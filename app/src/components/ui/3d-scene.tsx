'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useRef, useMemo, Suspense } from 'react'
import { Vector3, Color } from 'three'
import { Environment, Float, Text3D, useTexture } from '@react-three/drei'
import { motion } from 'framer-motion-3d'
import { MotionConfig } from 'framer-motion'

function FloatingParticles({ count = 100 }) {
  const positions = useMemo(() => {
    const pos = []
    for (let i = 0; i < count; i++) {
      pos.push([
        Math.random() * 20 - 10,
        Math.random() * 20 - 10,
        Math.random() * 20 - 10
      ])
    }
    return pos
  }, [count])

  return (
    <group>
      {positions.map((pos, i) => (
        <motion.mesh
          key={i}
          position={pos}
          initial={{ scale: 0 }}
          animate={{
            scale: Math.random() * 0.3 + 0.1,
            y: pos[1] + Math.random() * 2
          }}
          transition={{
            duration: Math.random() * 2 + 3,
            repeat: Infinity,
            repeatType: 'reverse',
            ease: 'easeInOut'
          }}
        >
          <sphereGeometry args={[0.1, 16, 16]} />
          <motion.meshStandardMaterial
            emissive={new Color('#34d399')}
            emissiveIntensity={2}
            transparent
            opacity={0.5}
            animate={{
              opacity: [0.2, 0.5, 0.2],
              emissiveIntensity: [1, 2, 1]
            }}
            transition={{
              duration: Math.random() * 2 + 2,
              repeat: Infinity,
              repeatType: 'reverse'
            }}
          />
        </motion.mesh>
      ))}
    </group>
  )
}

function FloatingText() {
  const { viewport } = useThree()
  const textRef = useRef()

  useFrame(({ clock }) => {
    if (textRef.current) {
      textRef.current.position.y = Math.sin(clock.getElapsedTime() * 0.5) * 0.2
    }
  })

  return (
    <Float
      speed={2}
      rotationIntensity={0.5}
      floatIntensity={0.5}
    >
      <Text3D
        ref={textRef}
        font="/fonts/Geist_Bold.json"
        size={viewport.width * 0.05}
        height={0.1}
        curveSegments={32}
        bevelEnabled
        bevelThickness={0.01}
        bevelSize={0.01}
        bevelOffset={0}
        bevelSegments={5}
        position={[-2, 0, 0]}
      >
        DIVINE TECH
        <meshStandardMaterial
          color="#34d399"
          emissive="#34d399"
          emissiveIntensity={2}
          roughness={0.1}
          metalness={0.8}
        />
      </Text3D>
    </Float>
  )
}

function Scene() {
  const { camera } = useThree()
  const cameraRef = useRef(camera)

  useFrame(({ mouse, viewport }) => {
    const x = (mouse.x * viewport.width) / 2
    const y = (mouse.y * viewport.height) / 2
    cameraRef.current.lookAt(new Vector3(x * 0.1, y * 0.1, 0))
  })

  return (
    <>
      <Environment preset="night" />
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <Suspense fallback={null}>
        <FloatingParticles />
        <FloatingText />
      </Suspense>
    </>
  )
}

export function Scene3D() {
  return (
    <div className="absolute inset-0 z-0">
      <MotionConfig transition={{ duration: 0.8, ease: [0.43, 0.13, 0.23, 0.96] }}>
        <Canvas
          camera={{ position: [0, 0, 10], fov: 50 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 2]}
        >
          <Scene />
        </Canvas>
      </MotionConfig>
    </div>
  )
}

