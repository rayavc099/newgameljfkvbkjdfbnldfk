import * as THREE from 'three'

const v3 = (x, y, z) => new THREE.Vector3(x, y, z)
const smooth = (t) => {
  const x = THREE.MathUtils.clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

function pointSegmentDistance(point, start, end) {
  const ab = end.clone().sub(start)
  const lengthSq = ab.lengthSq()
  const t = lengthSq > 1e-8 ? THREE.MathUtils.clamp(point.clone().sub(start).dot(ab) / lengthSq, 0, 1) : 0
  const nearest = start.clone().addScaledVector(ab, t)
  return point.distanceTo(nearest)
}

function applySkinWeights(geometry, segments, boneIndex, dimensions) {
  const position = geometry.getAttribute('position')
  const skinIndex = new Uint16Array(position.count * 4)
  const skinWeight = new Float32Array(position.count * 4)
  const { height, halfWidth, pelvisY, kneeY, chestY, neckY, headY, shoulderX } = dimensions
  const sigma = height * 0.17

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const y = position.getY(i)
    const z = position.getZ(i)
    const absX = Math.abs(x)
    const point = v3(x, y, z)

    const ranked = segments.map((segment) => {
      let distance = pointSegmentDistance(point, segment.start, segment.end)
      if (y > headY - height * 0.025 && segment.group !== 'head') distance += height * 0.45
      if (y > neckY && absX < shoulderX * 0.9 && segment.group === 'arm') distance += height * 0.35
      if (absX > shoulderX * 1.05 && y > pelvisY && y < chestY + height * 0.04 && segment.group !== 'arm') distance += height * 0.18
      if (y < kneeY && absX < halfWidth * 0.45 && segment.group === 'arm') distance += height * 0.35
      if (y < pelvisY * 0.72 && segment.group === 'torso') distance += height * 0.22
      const weight = Math.exp(-(distance * distance) / (2 * sigma * sigma))
      return { index: boneIndex.get(segment.bone), weight }
    }).sort((a, b) => b.weight - a.weight).slice(0, 4)

    let total = ranked.reduce((sum, entry) => sum + entry.weight, 0)
    if (total < 1e-8 && ranked.length) {
      ranked[0].weight = 1
      total = 1
    }
    for (let j = 0; j < ranked.length; j++) {
      skinIndex[i * 4 + j] = ranked[j].index
      skinWeight[i * 4 + j] = ranked[j].weight / total
    }
  }

  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndex, 4))
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeight, 4))
}

/** Build a lightweight runtime skeleton for the static TripoSR Blaze mesh. */
export function createBlazeRig(sourceRoot) {
  sourceRoot.updateMatrixWorld(true)
  const meshes = []
  sourceRoot.traverse((object) => {
    if (object.isMesh && object.geometry?.getAttribute('position')) meshes.push(object)
  })
  if (!meshes.length) return null

  const inverseRoot = sourceRoot.matrixWorld.clone().invert()
  const parts = meshes.map((source) => {
    const geometry = source.geometry.clone()
    const relative = inverseRoot.clone().multiply(source.matrixWorld)
    geometry.applyMatrix4(relative)
    geometry.computeBoundingBox()
    return { geometry, material: source.material }
  })
  const bounds = new THREE.Box3().makeEmpty()
  for (const part of parts) bounds.union(part.geometry.boundingBox)
  const size = bounds.getSize(new THREE.Vector3())
  const height = Math.max(size.y, 1e-3)
  const halfWidth = Math.max(size.x * 0.5, height * 0.2)
  const depth = Math.max(size.z, height * 0.25)
  const yPelvis = height * 0.48
  const ySpine = height * 0.61
  const yChest = height * 0.73
  const yNeck = height * 0.82
  const yHead = height * 0.88
  const shoulderY = height * 0.72
  const elbowY = height * 0.63
  const wristY = height * 0.565
  const handY = height * 0.54
  const kneeY = height * 0.29
  const ankleY = height * 0.085
  const footY = height * 0.045
  const shoulderX = halfWidth * 0.42
  const elbowX = halfWidth * 0.73
  const wristX = halfWidth * 0.92
  const handX = halfWidth * 0.99
  const hipX = halfWidth * 0.18
  const toeZ = depth * 0.16

  const root = new THREE.Group()
  root.name = 'Blaze_RuntimeRig'
  root.position.copy(sourceRoot.position)
  root.quaternion.copy(sourceRoot.quaternion)
  root.scale.copy(sourceRoot.scale)

  const bones = {}
  const boneList = []
  const worldPositions = new Map()
  const addBone = (name, parent, worldPosition) => {
    const bone = new THREE.Bone()
    bone.name = `Blaze_${name}`
    const parentWorld = parent ? worldPositions.get(parent.name) : v3(0, 0, 0)
    bone.position.copy(worldPosition).sub(parentWorld)
    if (parent) parent.add(bone)
    else root.add(bone)
    bone.userData.rigName = name
    bones[name] = bone
    boneList.push(bone)
    worldPositions.set(bone.name, worldPosition.clone())
    return bone
  }

  const rootBone = addBone('root', null, v3(0, 0, 0))
  const pelvis = addBone('pelvis', rootBone, v3(0, yPelvis, 0))
  const spine = addBone('spine', pelvis, v3(0, ySpine, 0))
  const chest = addBone('chest', spine, v3(0, yChest, 0))
  const neck = addBone('neck', chest, v3(0, yNeck, 0))
  addBone('head', neck, v3(0, yHead, 0))

  for (const side of [-1, 1]) {
    const suffix = side < 0 ? 'L' : 'R'
    const upperArm = addBone(`upperArm${suffix}`, chest, v3(side * shoulderX, shoulderY, 0))
    const forearm = addBone(`forearm${suffix}`, upperArm, v3(side * elbowX, elbowY, 0))
    const hand = addBone(`hand${suffix}`, forearm, v3(side * wristX, wristY, 0))
    addBone(`fingers${suffix}`, hand, v3(side * handX, handY, depth * 0.04))

    const thigh = addBone(`thigh${suffix}`, pelvis, v3(side * hipX, yPelvis, 0))
    const shin = addBone(`shin${suffix}`, thigh, v3(side * hipX, kneeY, 0))
    addBone(`foot${suffix}`, shin, v3(side * hipX, ankleY, toeZ))
  }

  const segments = [
    { bone: 'root', group: 'torso', start: v3(0, 0, 0), end: v3(0, yPelvis, 0) },
    { bone: 'pelvis', group: 'torso', start: v3(0, yPelvis, 0), end: v3(0, ySpine, 0) },
    { bone: 'spine', group: 'torso', start: v3(0, ySpine, 0), end: v3(0, yChest, 0) },
    { bone: 'chest', group: 'torso', start: v3(0, yChest, 0), end: v3(0, yNeck, 0) },
    { bone: 'neck', group: 'head', start: v3(0, yNeck, 0), end: v3(0, yHead, 0) },
    { bone: 'head', group: 'head', start: v3(0, yHead, 0), end: v3(0, height, 0) }
  ]
  for (const side of [-1, 1]) {
    const suffix = side < 0 ? 'L' : 'R'
    segments.push(
      { bone: `upperArm${suffix}`, group: 'arm', start: v3(side * shoulderX, shoulderY, 0), end: v3(side * elbowX, elbowY, 0) },
      { bone: `forearm${suffix}`, group: 'arm', start: v3(side * elbowX, elbowY, 0), end: v3(side * wristX, wristY, 0) },
      { bone: `hand${suffix}`, group: 'arm', start: v3(side * wristX, wristY, 0), end: v3(side * handX, handY, depth * 0.04) },
      { bone: `thigh${suffix}`, group: 'leg', start: v3(side * hipX, yPelvis, 0), end: v3(side * hipX, kneeY, 0) },
      { bone: `shin${suffix}`, group: 'leg', start: v3(side * hipX, kneeY, 0), end: v3(side * hipX, ankleY, 0) },
      { bone: `foot${suffix}`, group: 'leg', start: v3(side * hipX, ankleY, 0), end: v3(side * hipX, footY, toeZ) }
    )
  }
  const boneIndex = new Map(boneList.map((bone, index) => [bone.userData.rigName, index]))
  const dimensions = { height, halfWidth, pelvisY: yPelvis, kneeY, chestY: yChest, neckY: yNeck, headY: yHead, shoulderX }
  const skinnedMeshes = []

  for (const part of parts) {
    applySkinWeights(part.geometry, segments, boneIndex, dimensions)
    const skin = new THREE.SkinnedMesh(part.geometry, part.material)
    skin.name = 'Blaze_AutoSkinnedMesh'
    skin.castShadow = true
    skin.receiveShadow = false
    skin.frustumCulled = false
    root.add(skin)
    skinnedMeshes.push(skin)
  }

  root.updateMatrixWorld(true)
  const skeleton = new THREE.Skeleton(boneList)
  for (const skin of skinnedMeshes) skin.bind(skeleton)
  root.userData.runtimeRig = true
  return { root, bones, boneList, skeleton, height, vertexCount: parts.reduce((n, part) => n + part.geometry.getAttribute('position').count, 0) }
}

function keyframe(progress, keys) {
  if (progress <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const [end, value] = keys[i]
    if (progress <= end) {
      const [start, from] = keys[i - 1]
      return THREE.MathUtils.lerp(from, value, smooth((progress - start) / (end - start)))
    }
  }
  return keys[keys.length - 1][1]
}

/** Apply Blaze's idle, run, signature flame-slash, hit, and fall poses. */
export function poseBlaze(rig, motion) {
  if (!rig) return
  const b = rig.bones
  for (const bone of rig.boneList) bone.rotation.set(0, 0, 0)

  const showcase = Boolean(motion.showcase)
  const cycle = motion.time * (motion.moving ? 10.5 : showcase ? 1.45 : 1.8) + motion.phase
  b.spine.rotation.x = Math.sin(cycle * 0.5) * (motion.moving ? 0.055 : showcase ? 0.04 : 0.022)
  b.chest.rotation.x = Math.sin(cycle) * (motion.moving ? 0.035 : showcase ? 0.052 : 0.025)
  b.head.rotation.z = Math.sin(cycle * 0.72) * (showcase ? 0.038 : 0.018)
  b.upperArmL.rotation.y = Math.sin(cycle) * (motion.moving ? 0.22 : showcase ? 0.11 : 0.035)
  b.upperArmR.rotation.y = -Math.sin(cycle) * (motion.moving ? 0.22 : showcase ? 0.11 : 0.035)
  b.thighL.rotation.x = Math.sin(cycle) * (motion.moving ? 0.34 : showcase ? 0.025 : 0.015)
  b.thighR.rotation.x = -Math.sin(cycle) * (motion.moving ? 0.34 : showcase ? 0.025 : 0.015)
  b.shinL.rotation.x = Math.max(0, -Math.sin(cycle)) * (motion.moving ? 0.25 : 0)
  b.shinR.rotation.x = Math.max(0, Math.sin(cycle)) * (motion.moving ? 0.25 : 0)

  if (showcase && !motion.moving) {
    const flourish = Math.pow(Math.max(0, Math.sin(motion.time * 0.48 + motion.phase)), 10)
    b.spine.rotation.y += Math.sin(cycle * 0.34) * 0.14
    b.chest.rotation.y += Math.sin(cycle * 0.34) * 0.10
    b.upperArmL.rotation.z -= 0.10 + Math.sin(cycle * 0.52) * 0.045
    b.upperArmR.rotation.z += 0.11 - flourish * 0.72
    b.forearmR.rotation.y -= flourish * 0.52
    b.head.rotation.x += Math.sin(cycle * 0.68) * 0.026
  }

  if (motion.attackProgress != null && motion.attackProgress >= 0) {
    const p = THREE.MathUtils.clamp(motion.attackProgress, 0, 1)
    b.chest.rotation.y += keyframe(p, [[0, -0.12], [0.2, -0.48], [0.52, 0.54], [0.72, 0.28], [1, 0]])
    b.chest.rotation.x += keyframe(p, [[0, -0.08], [0.2, -0.22], [0.52, 0.28], [0.72, 0.12], [1, 0]])
    b.spine.rotation.y += keyframe(p, [[0, 0.05], [0.2, 0.28], [0.52, -0.36], [0.72, -0.14], [1, 0]])
    b.upperArmR.rotation.y += keyframe(p, [[0, 0.15], [0.2, 1.02], [0.52, -1.28], [0.72, -0.62], [1, 0]])
    b.forearmR.rotation.y += keyframe(p, [[0, 0], [0.2, 0.22], [0.52, -0.72], [0.72, -0.36], [1, 0]])
    b.upperArmR.rotation.z += keyframe(p, [[0, 0.02], [0.2, 0.46], [0.52, -0.26], [0.72, -0.12], [1, 0]])
    b.upperArmL.rotation.y += keyframe(p, [[0, -0.05], [0.2, -0.38], [0.52, 0.42], [0.72, 0.2], [1, 0]])
    b.forearmL.rotation.y += keyframe(p, [[0, 0], [0.2, -0.16], [0.52, 0.3], [0.72, 0.12], [1, 0]])
    b.thighL.rotation.x += keyframe(p, [[0, 0], [0.2, -0.16], [0.52, 0.22], [0.72, 0.1], [1, 0]])
    b.thighR.rotation.x += keyframe(p, [[0, 0], [0.2, 0.12], [0.52, -0.18], [0.72, -0.08], [1, 0]])
    b.shinR.rotation.x += keyframe(p, [[0, 0], [0.2, 0.08], [0.52, 0.32], [0.72, 0.16], [1, 0]])
  }

  if (motion.hitProgress != null && motion.hitProgress >= 0) {
    const hit = Math.sin(Math.PI * THREE.MathUtils.clamp(motion.hitProgress, 0, 1))
    b.chest.rotation.x -= hit * 0.3
    b.chest.rotation.z += hit * motion.hitSide * 0.22
    b.head.rotation.z += hit * motion.hitSide * 0.18
    b.upperArmL.rotation.z -= hit * 0.38
    b.upperArmR.rotation.z += hit * 0.38
    b.forearmL.rotation.z -= hit * 0.18
    b.forearmR.rotation.z += hit * 0.18
    b.thighL.rotation.x -= hit * 0.08
    b.thighR.rotation.x -= hit * 0.08
  }

  if (motion.deathProgress != null && motion.deathProgress >= 0) {
    const fall = smooth(motion.deathProgress)
    b.spine.rotation.x -= fall * 0.58
    b.chest.rotation.z += fall * 0.42
    b.head.rotation.x += fall * 0.3
    b.upperArmL.rotation.z -= fall * 0.9
    b.upperArmR.rotation.z += fall * 0.9
    b.thighL.rotation.x += fall * 0.48
    b.thighR.rotation.x += fall * 0.48
    b.shinL.rotation.x -= fall * 0.24
    b.shinR.rotation.x -= fall * 0.24
  }
}
