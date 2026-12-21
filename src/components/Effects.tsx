import { EffectComposer, N8AO, SMAA } from "@react-three/postprocessing";

/** Desktop only. Lazy-loaded, so phones never download it. */
export default function Effects() {
  return (
    <EffectComposer enableNormalPass={false} multisampling={0}>
      <N8AO
        halfRes
        aoRadius={1.6}
        intensity={0.7}
        aoSamples={6}
        denoiseSamples={4}
      />
      <SMAA />
    </EffectComposer>
  );
}
