import { Composition, registerRoot } from "remotion";
import { DAI_MAU_THEM, MauThem } from "./MauThem";
registerRoot(() => <Composition id="mau-them" component={MauThem} durationInFrames={DAI_MAU_THEM} fps={30} width={1080} height={1920} />);
