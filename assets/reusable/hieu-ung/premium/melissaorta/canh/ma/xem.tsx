import { Composition, registerRoot } from "remotion";
import { CANH, DAI, MauCanh } from "./MauCanh";
registerRoot(() => <Composition id="mau-canh" component={MauCanh} durationInFrames={CANH.length * DAI} fps={30} width={1080} height={1920} />);
