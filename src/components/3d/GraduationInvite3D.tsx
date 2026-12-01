import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type {
  CardMessageContent,
  InvitationRecord,
  ResponseChoice,
} from '../../types/invitation';
import {
  CARD_CANVAS_H,
  CARD_CANVAS_W,
  CHECKBOX_REGIONS,
  createCardFrontTexture,
  createCardInsideLeftTexture,
  createEnvelopeFrontTexture,
  drawCardInsideRightCanvas,
  loadImage,
} from '../../utils/cardTextures';

export type InviteStage = 'sealed' | 'peeking' | 'extracting' | 'ready';

const CARD_W = 2.15;
const CARD_H = 3.02;
const CARD_THICKNESS = 0.022;

const ENV_W = 3.36;
const ENV_H = 2.26;
const ENV_DEPTH = 0.088;
const TEAR_H = 0.25;
const TEAR_SEGMENTS = 18;

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface SceneProps {
  invitation: InvitationRecord;
  content: CardMessageContent;
  stage: InviteStage;
  onStageChange: (next: InviteStage) => void;
  tearProgress: number;
  isCardOpen: boolean;
  onToggleCardOpen: () => void;
  selectedChoice: ResponseChoice | null;
  selectionVersion: number;
  onSelectChoice: (choice: ResponseChoice) => void;
  onAnimationComplete: (choice: ResponseChoice, version: number) => void;
}

const EnvelopeAndCardScene: React.FC<SceneProps> = ({
  invitation,
  content,
  stage,
  onStageChange,
  tearProgress,
  isCardOpen,
  onToggleCardOpen,
  selectedChoice,
  selectionVersion,
  onSelectChoice,
  onAnimationComplete,
}) => {
  const stageRootRef = useRef<THREE.Group>(null);
  const envelopeGroupRef = useRef<THREE.Group>(null);
  const tearGroupRef = useRef<THREE.Group>(null);
  const segmentRefs = useRef<Array<THREE.Mesh | null>>([]);
  const pullTabRef = useRef<THREE.Group>(null);

  const cardGroupRef = useRef<THREE.Group>(null);
  const frontFlapRef = useRef<THREE.Group>(null);

  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [hoveredChoice, setHoveredChoice] = useState<ResponseChoice | null>(null);
  const [hoveredInteractive, setHoveredInteractive] = useState(false);

  const stripDetachRef = useRef(0);
  const peekTimeRef = useRef(0);
  const extractTimeRef = useRef(0);
  const markProgressRef = useRef(0);
  const notifiedVersionRef = useRef(0);

  const { viewport } = useThree();

  useEffect(() => {
    let active = true;
    loadImage('/utf-branco.png').then((img) => {
      if (active) setLogoImg(img);
    });
    return () => {
      active = false;
    };
  }, []);

  const envelopeFrontTexture = useMemo(
    () => createEnvelopeFrontTexture(invitation, logoImg),
    [invitation, logoImg]
  );

  const frontTexture = useMemo(
    () => createCardFrontTexture(invitation, logoImg),
    [invitation, logoImg]
  );

  const insideLeftTexture = useMemo(() => createCardInsideLeftTexture(), []);

  const { rightCanvas, rightTexture } = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = CARD_CANVAS_W;
    canvas.height = CARD_CANVAS_H;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;
    return { rightCanvas: canvas, rightTexture: texture };
  }, []);

  useEffect(() => {
    markProgressRef.current = 0;
    drawCardInsideRightCanvas(
      rightCanvas,
      content,
      selectedChoice,
      markProgressRef.current,
      hoveredChoice
    );
    rightTexture.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectionVersion]);

  useEffect(() => {
    drawCardInsideRightCanvas(
      rightCanvas,
      content,
      selectedChoice,
      markProgressRef.current,
      hoveredChoice
    );
    rightTexture.needsUpdate = true;
  }, [hoveredChoice, content, selectedChoice, rightCanvas, rightTexture]);

  useEffect(() => {
    if (stage === 'sealed') {
      document.body.style.cursor = 'ew-resize';
    } else if (hoveredChoice || hoveredInteractive) {
      document.body.style.cursor = 'pointer';
    } else {
      document.body.style.cursor = 'grab';
    }
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [stage, hoveredChoice, hoveredInteractive]);

  const envFrontMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: envelopeFrontTexture,
        roughness: 0.65,
        transparent: true,
        opacity: 1,
      }),
    [envelopeFrontTexture]
  );

  const envBodyMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#121215',
        roughness: 0.72,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const envLiningMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1E1E24',
        roughness: 0.85,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const tearStripMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#1B1B20',
        roughness: 0.65,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const goldAccentMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#FFCC00',
        roughness: 0.35,
        metalness: 0.25,
        transparent: true,
        opacity: 1,
      }),
    []
  );

  const frontFlapMaterials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({ color: '#18181B', roughness: 0.7 });
    const outerCoverMat = new THREE.MeshStandardMaterial({
      map: frontTexture,
      roughness: 0.55,
      metalness: 0.08,
    });
    const innerLeftMat = new THREE.MeshStandardMaterial({
      map: insideLeftTexture,
      roughness: 0.92,
    });
    return [edgeMat, edgeMat, edgeMat, edgeMat, outerCoverMat, innerLeftMat];
  }, [frontTexture, insideLeftTexture]);

  const basePanelMaterials = useMemo(() => {
    const edgeMat = new THREE.MeshStandardMaterial({ color: '#E4E0D5', roughness: 0.8 });
    const innerRightMat = new THREE.MeshStandardMaterial({
      map: rightTexture,
      roughness: 0.92,
    });
    const backCoverMat = new THREE.MeshStandardMaterial({ color: '#0D0D0F', roughness: 0.65 });
    return [edgeMat, edgeMat, edgeMat, edgeMat, innerRightMat, backCoverMat];
  }, [rightTexture]);

  useEffect(() => {
    return () => {
      envelopeFrontTexture.dispose();
      frontTexture.dispose();
      insideLeftTexture.dispose();
      rightTexture.dispose();
      envFrontMat.dispose();
      envBodyMat.dispose();
      envLiningMat.dispose();
      tearStripMat.dispose();
      goldAccentMat.dispose();
    };
  }, [
    envelopeFrontTexture,
    frontTexture,
    insideLeftTexture,
    rightTexture,
    envFrontMat,
    envBodyMat,
    envLiningMat,
    tearStripMat,
    goldAccentMat,
  ]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const damp = 1 - Math.exp(-6 * delta);

    const effectiveTear = stage === 'sealed' ? tearProgress : 1;
    if (stage !== 'sealed') {
      stripDetachRef.current = Math.min(1, stripDetachRef.current + delta / 0.42);
    }
    const detach = stripDetachRef.current;

    const segW = ENV_W / TEAR_SEGMENTS;
    for (let i = 0; i < TEAR_SEGMENTS; i++) {
      const seg = segmentRefs.current[i];
      if (!seg) continue;

      const segNorm = (i + 0.5) / TEAR_SEGMENTS;
      const baseX = -ENV_W / 2 + segW * (i + 0.5);
      const baseY = ENV_H / 2 + TEAR_H / 2;

      if (segNorm <= effectiveTear) {
        const localPeel = Math.min(1, (effectiveTear - segNorm) * 4.5 + 0.18);
        seg.position.x = baseX + localPeel * 0.14 + detach * 1.15;
        seg.position.y = baseY + localPeel * 0.24 + detach * 0.42;
        seg.position.z = localPeel * 0.06;
        seg.rotation.z = localPeel * 0.34 + detach * 0.25;
        seg.rotation.x = -localPeel * 0.42;
      } else {
        seg.position.set(baseX, baseY, 0);
        seg.rotation.set(0, 0, 0);
      }
    }

    if (pullTabRef.current) {
      const tabX = -ENV_W / 2 + effectiveTear * ENV_W + detach * 1.15;
      const tabY = ENV_H / 2 + TEAR_H / 2 + effectiveTear * 0.22 + detach * 0.42;
      pullTabRef.current.position.set(tabX, tabY, ENV_DEPTH / 2 + 0.015);
      pullTabRef.current.rotation.z = effectiveTear * 0.28;
    }

    const stripOpacity = Math.max(0, 1 - detach * 1.35);
    tearStripMat.opacity = stripOpacity;

    if (stage === 'peeking') {
      peekTimeRef.current += delta;
      if (peekTimeRef.current >= 0.75) {
        onStageChange('extracting');
      }
    } else if (stage === 'extracting') {
      extractTimeRef.current += delta;
      if (extractTimeRef.current >= 1.2) {
        onStageChange('ready');
      }
    }

    let envY = 0;
    let envOpacity = 1;
    let cardY = -0.02;
    let cardRotZ = -Math.PI / 2;

    if (stage === 'sealed') {
      const subtlePeek = Math.max(0, (tearProgress - 0.35) / 0.65) * 0.28;
      cardY = -0.02 + subtlePeek;
      cardRotZ = -Math.PI / 2;
    } else if (stage === 'peeking') {
      const p = easeOutCubic(Math.min(1, peekTimeRef.current / 0.65));
      cardY = 0.26 + p * 0.42;
      cardRotZ = -Math.PI / 2;
    } else if (stage === 'extracting') {
      const t = Math.min(1, extractTimeRef.current / 1.2);
      const slidePhase = easeOutCubic(Math.min(1, t / 0.55));
      const rotatePhase = easeInOutCubic(Math.max(0, (t - 0.28) / 0.72));

      envY = -4.2 * easeInOutCubic(Math.max(0, (t - 0.15) / 0.85));
      envOpacity = Math.max(0, 1 - Math.max(0, (t - 0.25) / 0.55));

      const liftedY = 0.68 + slidePhase * 0.78;
      cardY = THREE.MathUtils.lerp(liftedY, 0, rotatePhase);
      cardRotZ = THREE.MathUtils.lerp(-Math.PI / 2, 0, rotatePhase);
    } else {
      envY = -5;
      envOpacity = 0;
      cardY = 0;
      cardRotZ = 0;
    }

    envFrontMat.opacity = envOpacity;
    envBodyMat.opacity = envOpacity;
    envLiningMat.opacity = envOpacity;
    goldAccentMat.opacity = stage === 'sealed' ? 1 : Math.min(stripOpacity, envOpacity);

    if (envelopeGroupRef.current) {
      envelopeGroupRef.current.visible = envOpacity > 0.01;
      envelopeGroupRef.current.position.y = envY;
    }

    const targetFlapAngle = stage === 'ready' && isCardOpen ? -Math.PI * 0.92 : 0;
    if (frontFlapRef.current) {
      frontFlapRef.current.rotation.y = THREE.MathUtils.lerp(
        frontFlapRef.current.rotation.y,
        targetFlapAngle,
        damp
      );
    }

    if (stageRootRef.current && cardGroupRef.current) {
      const envFitX = (viewport.width * 0.88) / ENV_W;
      const envFitY = (viewport.height * 0.78) / (ENV_H + TEAR_H);
      const envTargetScale = Math.min(1.06, envFitX, envFitY);

      const openFactor =
        stage === 'ready' && frontFlapRef.current
          ? Math.min(1, Math.abs(frontFlapRef.current.rotation.y) / (Math.PI * 0.92))
          : 0;

      const cardEffectiveW = CARD_W * (1 + openFactor * 0.96);
      const cardFitX = (viewport.width * 0.9) / cardEffectiveW;
      const cardFitY = (viewport.height * 0.86) / CARD_H;
      const cardTargetScale = Math.min(1.08, cardFitX, cardFitY);

      if (stage === 'sealed' || stage === 'peeking') {
        stageRootRef.current.scale.setScalar(
          THREE.MathUtils.lerp(stageRootRef.current.scale.x, envTargetScale, damp)
        );
      } else if (stage === 'extracting') {
        const t = easeInOutCubic(Math.min(1, extractTimeRef.current / 1.2));
        const blendedScale = THREE.MathUtils.lerp(envTargetScale, cardTargetScale, t);
        stageRootRef.current.scale.setScalar(blendedScale);
      } else {
        stageRootRef.current.scale.setScalar(
          THREE.MathUtils.lerp(stageRootRef.current.scale.x, cardTargetScale, damp)
        );
      }

      const targetCardX = stage === 'ready' ? CARD_W * 0.48 * openFactor : 0;
      cardGroupRef.current.position.x = THREE.MathUtils.lerp(
        cardGroupRef.current.position.x,
        targetCardX,
        damp
      );
      cardGroupRef.current.position.y = cardY;
      cardGroupRef.current.rotation.z = cardRotZ;
    }

    if (selectedChoice && selectionVersion > 0 && markProgressRef.current < 1) {
      markProgressRef.current = Math.min(1, markProgressRef.current + delta / 0.55);
      drawCardInsideRightCanvas(
        rightCanvas,
        content,
        selectedChoice,
        markProgressRef.current,
        hoveredChoice
      );
      rightTexture.needsUpdate = true;

      if (
        markProgressRef.current >= 1 &&
        notifiedVersionRef.current !== selectionVersion
      ) {
        notifiedVersionRef.current = selectionVersion;
        onAnimationComplete(selectedChoice, selectionVersion);
      }
    }
  });

  const acceptHitPos: [number, number, number] = [
    (CHECKBOX_REGIONS.accept.hitX - 0.5) * CARD_W,
    (0.5 - CHECKBOX_REGIONS.accept.hitY) * CARD_H,
    CARD_THICKNESS / 2 + 0.006,
  ];
  const declineHitPos: [number, number, number] = [
    (CHECKBOX_REGIONS.decline.hitX - 0.5) * CARD_W,
    (0.5 - CHECKBOX_REGIONS.decline.hitY) * CARD_H,
    CARD_THICKNESS / 2 + 0.006,
  ];

  const segW = ENV_W / TEAR_SEGMENTS;

  return (
    <group ref={stageRootRef} rotation={[-0.08, 0, 0]}>
      <group ref={envelopeGroupRef}>
        <mesh position={[0, 0, -ENV_DEPTH / 2 + 0.007]} material={envBodyMat} castShadow receiveShadow>
          <boxGeometry args={[ENV_W, ENV_H, 0.014]} />
        </mesh>

        <mesh position={[0, 0, -ENV_DEPTH / 2 + 0.015]} material={envLiningMat}>
          <planeGeometry args={[ENV_W - 0.06, ENV_H - 0.04]} />
        </mesh>

        <mesh position={[-ENV_W / 2 + 0.015, 0, 0]} material={envBodyMat}>
          <boxGeometry args={[0.03, ENV_H, ENV_DEPTH]} />
        </mesh>

        <mesh position={[ENV_W / 2 - 0.015, 0, 0]} material={envBodyMat}>
          <boxGeometry args={[0.03, ENV_H, ENV_DEPTH]} />
        </mesh>

        <mesh position={[0, -ENV_H / 2 + 0.015, 0]} material={envBodyMat}>
          <boxGeometry args={[ENV_W, 0.03, ENV_DEPTH]} />
        </mesh>

        <mesh position={[0, 0, ENV_DEPTH / 2 - 0.007]} material={envFrontMat} castShadow receiveShadow>
          <boxGeometry args={[ENV_W, ENV_H, 0.014]} />
        </mesh>

        <mesh position={[0, ENV_H / 2, ENV_DEPTH / 2 + 0.002]} material={goldAccentMat}>
          <boxGeometry args={[ENV_W, 0.016, 0.004]} />
        </mesh>

        <group ref={tearGroupRef}>
          {Array.from({ length: TEAR_SEGMENTS }).map((_, i) => (
            <mesh
              key={i}
              ref={(el) => {
                segmentRefs.current[i] = el;
              }}
              position={[
                -ENV_W / 2 + segW * (i + 0.5),
                ENV_H / 2 + TEAR_H / 2,
                0,
              ]}
              material={tearStripMat}
              castShadow
            >
              <boxGeometry args={[segW * 0.98, TEAR_H, ENV_DEPTH]} />
            </mesh>
          ))}

          <group
            ref={pullTabRef}
            position={[-ENV_W / 2, ENV_H / 2 + TEAR_H / 2, ENV_DEPTH / 2 + 0.015]}
          >
            <mesh material={goldAccentMat}>
              <boxGeometry args={[0.32, TEAR_H * 0.86, 0.02]} />
            </mesh>
          </group>
        </group>
      </group>

      <group ref={cardGroupRef} position={[0, -0.02, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <mesh
          position={[0, 0, -CARD_THICKNESS / 2 - 0.001]}
          material={basePanelMaterials}
          castShadow
          receiveShadow
          onClick={(e) => {
            if (stage !== 'ready') return;
            e.stopPropagation();
            onToggleCardOpen();
          }}
          onPointerOver={() => {
            if (stage === 'ready') setHoveredInteractive(true);
          }}
          onPointerOut={() => setHoveredInteractive(false)}
        >
          <boxGeometry args={[CARD_W, CARD_H, CARD_THICKNESS]} />
        </mesh>

        {stage === 'ready' && isCardOpen && (
          <>
            <mesh
              position={[acceptHitPos[0], acceptHitPos[1], 0.004]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectChoice('accept');
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredChoice('accept');
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredChoice(null);
              }}
            >
              <planeGeometry
                args={[
                  CHECKBOX_REGIONS.accept.hitW * CARD_W,
                  CHECKBOX_REGIONS.accept.hitH * CARD_H,
                ]}
              />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>

            <mesh
              position={[declineHitPos[0], declineHitPos[1], 0.004]}
              onClick={(e) => {
                e.stopPropagation();
                onSelectChoice('decline');
              }}
              onPointerOver={(e) => {
                e.stopPropagation();
                setHoveredChoice('decline');
              }}
              onPointerOut={(e) => {
                e.stopPropagation();
                setHoveredChoice(null);
              }}
            >
              <planeGeometry
                args={[
                  CHECKBOX_REGIONS.decline.hitW * CARD_W,
                  CHECKBOX_REGIONS.decline.hitH * CARD_H,
                ]}
              />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>
          </>
        )}

        <group ref={frontFlapRef} position={[-CARD_W / 2, 0, CARD_THICKNESS / 2 + 0.001]}>
          <mesh
            position={[CARD_W / 2, 0, 0]}
            material={frontFlapMaterials}
            castShadow
            receiveShadow
            onClick={(e) => {
              if (stage !== 'ready') return;
              e.stopPropagation();
              onToggleCardOpen();
            }}
            onPointerOver={() => {
              if (stage === 'ready') setHoveredInteractive(true);
            }}
            onPointerOut={() => setHoveredInteractive(false)}
          >
            <boxGeometry args={[CARD_W, CARD_H, CARD_THICKNESS]} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

interface GraduationInvite3DProps {
  invitation: InvitationRecord;
  content: CardMessageContent;
  stage: InviteStage;
  onStageChange: (next: InviteStage) => void;
  tearProgress: number;
  onTearProgressChange: (progress: number) => void;
  isCardOpen: boolean;
  onToggleCardOpen: () => void;
  selectedChoice: ResponseChoice | null;
  selectionVersion: number;
  onSelectChoice: (choice: ResponseChoice) => void;
  onAnimationComplete: (choice: ResponseChoice, version: number) => void;
}

export const GraduationInvite3D: React.FC<GraduationInvite3DProps> = ({
  invitation,
  content,
  stage,
  onStageChange,
  tearProgress,
  onTearProgressChange,
  isCardOpen,
  onToggleCardOpen,
  selectedChoice,
  selectionVersion,
  onSelectChoice,
  onAnimationComplete,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragStartXRef = useRef<number | null>(null);
  const dragBaseProgressRef = useRef(0);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'sealed') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartXRef.current = e.clientX;
    dragBaseProgressRef.current = tearProgress;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'sealed' || dragStartXRef.current === null || !containerRef.current) return;
    const containerW = containerRef.current.getBoundingClientRect().width;
    const dragDistance = Math.min(Math.max(containerW * 0.42, 140), 280);
    const deltaX = Math.max(0, e.clientX - dragStartXRef.current);
    const next = Math.min(1, dragBaseProgressRef.current + deltaX / dragDistance);
    onTearProgressChange(next);

    if (next >= 0.82) {
      dragStartXRef.current = null;
      onTearProgressChange(1);
      onStageChange('peeking');
    }
  };

  const handlePointerUp = () => {
    if (stage !== 'sealed' || dragStartXRef.current === null) return;
    dragStartXRef.current = null;
    if (tearProgress >= 0.52) {
      onTearProgressChange(1);
      onStageChange('peeking');
    } else {
      onTearProgressChange(0);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className="relative h-[470px] w-full touch-pan-y select-none sm:h-[570px] lg:h-[630px]"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0.2, 5.2], fov: 38 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        {/* <color attach="background" args={['#0B0B0C']} /> */}
        <ambientLight intensity={1.25} />
        <directionalLight
          position={[2, 4, 5]}
          intensity={0.95}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <directionalLight position={[-2.5, 2, 4]} intensity={0.4} />

        <Environment preset="studio" environmentIntensity={0.45} />

        <EnvelopeAndCardScene
          invitation={invitation}
          content={content}
          stage={stage}
          onStageChange={onStageChange}
          tearProgress={tearProgress}
          isCardOpen={isCardOpen}
          onToggleCardOpen={onToggleCardOpen}
          selectedChoice={selectedChoice}
          selectionVersion={selectionVersion}
          onSelectChoice={onSelectChoice}
          onAnimationComplete={onAnimationComplete}
        />

        <OrbitControls
          makeDefault
          enabled={stage === 'ready'}
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI * 0.22}
          maxPolarAngle={Math.PI * 0.72}
          enableDamping
          dampingFactor={0.07}
        />

        <ContactShadows
          position={[0, -1.8, 0]}
          opacity={0.45}
          scale={10}
          blur={2.2}
          far={4}
        />
      </Canvas>
    </div>
  );
};