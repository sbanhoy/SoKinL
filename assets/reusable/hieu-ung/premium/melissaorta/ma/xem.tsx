import { Composition, registerRoot } from "remotion";
import { DAI_MAU, MauMelissa } from "./Mau";
registerRoot(() => <Composition id="mau-melissaorta" component={MauMelissa} durationInFrames={DAI_MAU} fps={30} width={1080} height={1920} />);
