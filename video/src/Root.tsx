import {Composition, Still} from 'remotion';
import {SunThumbA, SunThumbB, SunThumbC} from './thumb/SunThumbs';
import {WoodpeckerThumb} from './thumb/WoodpeckerThumb';
import {IcebergThumbA, IcebergThumbB} from './thumb/IcebergThumbs';
import {MoneyThumbA, MoneyThumbB, MoneyThumbC} from './thumb/MoneyThumbs';
import {BlackBoxThumbA, BlackBoxThumbB, BlackBoxThumbC} from './thumb/BlackBoxThumbs';
import {IcebergShort, DURATION_FRAMES} from './iceberg/Main';
import {FPS} from './iceberg/timing';
import {TrashSun, DURATION_FRAMES as SUN_FRAMES} from './sun/Main';
import {IcebergLong, DURATION_FRAMES as ICEL_FRAMES} from './iceberglong/Main';
import {SeawaterShort, DURATION_FRAMES as SEA_FRAMES} from './seawater/Main';
import {MoneyShort, MoneyCover, DURATION_FRAMES as MONEY_FRAMES} from './money/Main';
import {MoneyLong, DURATION_FRAMES as MONEYL_FRAMES} from './moneylong/Main';
import {BlackBoxShort, BlackBoxCover, DURATION_FRAMES as BB_FRAMES} from './blackbox/Main';
import {LightningShort, LightningCover, DURATION_FRAMES as LIGHTNING_FRAMES} from './lightning/Main';
import {LightningCoverA, LightningCoverB, LightningCoverC} from './lightning/Covers';
import {BBStreamShort, BBStreamCover, DURATION_FRAMES as BBSTREAM_FRAMES} from './bbstream/Main';
import {CoreShort, CoreCover, DURATION_FRAMES as CORE_FRAMES} from './core/Main';
import {MosquitoShort, MosquitoCover, DURATION_FRAMES as MOSQUITO_FRAMES} from './mosquito/Main';
import {AsteroidShort, AsteroidCover, DURATION_FRAMES as ASTEROID_FRAMES} from './asteroid/Main';
import {SleepShort, SleepCover, DURATION_FRAMES as SLEEP_FRAMES} from './sleep/Main';
import {TitanicShort, TitanicCover, DURATION_FRAMES as TITANIC_FRAMES} from './titanic/Main';
import {PlasticShort, PlasticCover, DURATION_FRAMES as PLASTIC_FRAMES} from './plastic/Main';
import {PlasticHookAfter, HOOK_V2_FRAMES} from './plastic/HookV2';
import {BugRigSheet} from './kit/BugRig';
import {TreesShort, TreesCover, DURATION_FRAMES as TREES_FRAMES} from './trees/Main';
import {ViceShort, ViceCover, DURATION_FRAMES as VICE_FRAMES} from './vicecity/Main';
import {SaharaShort, SaharaCover, DURATION_FRAMES as SAHARA_FRAMES} from './sahara/Main';
import {MammothRigTest, MammothShort, MammothCover, DURATION_FRAMES as MAMMOTH_FRAMES} from './mammoth/Main';
import {VoyagerShort, VoyagerCover, DURATION_FRAMES as VOYAGER_FRAMES} from './voyager/Main';
import {Y1977Short, Y1977Cover, DURATION_FRAMES as Y1977_FRAMES} from './y1977/Main';
import {VoyagerLong, DURATION_FRAMES as VLONG_FRAMES} from './voyagerlong/Main';
import {VoyagerThumbA, VoyagerThumbB, VoyagerThumbC} from './voyagerlong/Thumbs';
import {SpaceDCShort, SpaceDCCover, DURATION_FRAMES as SPACEDC_FRAMES} from './spacedc/Main';
import {PisaShort, PisaCover, DURATION_FRAMES as PISA_FRAMES} from './pisa/Main';
import {SuperIceShort, SuperIceCover, DURATION_FRAMES as SUPERICE_FRAMES} from './superice/Main';
import {BlackBoxLong, DURATION_FRAMES as BBL_FRAMES} from './blackboxlong/Main';

export const Root = () => (
  <>
    <Composition id="Iceberg" component={IcebergShort} durationInFrames={DURATION_FRAMES} fps={FPS} width={1080} height={1920} />
    <Still id="SunThumbA" component={SunThumbA} width={1280} height={720} />
    <Still id="SunThumbB" component={SunThumbB} width={1280} height={720} />
    <Still id="SunThumbC" component={SunThumbC} width={1280} height={720} />
    <Still id="WoodpeckerThumb" component={WoodpeckerThumb} width={1280} height={720} />
    <Still id="IcebergThumbA" component={IcebergThumbA} width={1280} height={720} />
    <Still id="IcebergThumbB" component={IcebergThumbB} width={1280} height={720} />
    <Composition id="TrashSun" component={TrashSun} durationInFrames={SUN_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="IcebergLong" component={IcebergLong} durationInFrames={ICEL_FRAMES} fps={60} width={1920} height={1080} />
    <Composition id="Seawater" component={SeawaterShort} durationInFrames={SEA_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="Money" component={MoneyShort} durationInFrames={MONEY_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="MoneyCover" component={MoneyCover} width={1080} height={1920} />
    <Composition id="MoneyLong" component={MoneyLong} durationInFrames={MONEYL_FRAMES} fps={60} width={1920} height={1080} />
    <Still id="MoneyThumbA" component={MoneyThumbA} width={1280} height={720} />
    <Still id="MoneyThumbB" component={MoneyThumbB} width={1280} height={720} />
    <Still id="MoneyThumbC" component={MoneyThumbC} width={1280} height={720} />
    <Composition id="BlackBox" component={BlackBoxShort} durationInFrames={BB_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="BlackBoxCover" component={BlackBoxCover} width={1080} height={1920} />
    <Composition id="Lightning" component={LightningShort} durationInFrames={LIGHTNING_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="LightningCover" component={LightningCover} width={1080} height={1920} />
    <Still id="LightningCoverA" component={LightningCoverA} width={1080} height={1920} />
    <Still id="LightningCoverB" component={LightningCoverB} width={1080} height={1920} />
    <Still id="LightningCoverC" component={LightningCoverC} width={1080} height={1920} />
    <Composition id="BBStream" component={BBStreamShort} durationInFrames={BBSTREAM_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="BBStreamCover" component={BBStreamCover} width={1080} height={1920} />
    <Composition id="Core" component={CoreShort} durationInFrames={CORE_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="CoreCover" component={CoreCover} width={1080} height={1920} />
    <Composition id="Mosquito" component={MosquitoShort} durationInFrames={MOSQUITO_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="MosquitoCover" component={MosquitoCover} width={1080} height={1920} />
    <Composition id="Asteroid" component={AsteroidShort} durationInFrames={ASTEROID_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="AsteroidCover" component={AsteroidCover} width={1080} height={1920} />
    <Composition id="Sleep" component={SleepShort} durationInFrames={SLEEP_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="SleepCover" component={SleepCover} width={1080} height={1920} />
    <Composition id="Titanic" component={TitanicShort} durationInFrames={TITANIC_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="TitanicCover" component={TitanicCover} width={1080} height={1920} />
    <Composition id="Plastic" component={PlasticShort} durationInFrames={PLASTIC_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="PlasticCover" component={PlasticCover} width={1080} height={1920} />
    <Composition id="Trees" component={TreesShort} durationInFrames={TREES_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="TreesCover" component={TreesCover} width={1080} height={1920} />
    <Composition id="Vice" component={ViceShort} durationInFrames={VICE_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="ViceCover" component={ViceCover} width={1080} height={1920} />
    <Composition id="Sahara" component={SaharaShort} durationInFrames={SAHARA_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="SaharaCover" component={SaharaCover} width={1080} height={1920} />
    <Composition id="Mammoth" component={MammothShort} durationInFrames={MAMMOTH_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="MammothCover" component={MammothCover} width={1080} height={1920} />
    <Composition id="Voyager" component={VoyagerShort} durationInFrames={VOYAGER_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="VoyagerCover" component={VoyagerCover} width={1080} height={1920} />
    <Composition id="Y1977" component={Y1977Short} durationInFrames={Y1977_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="Y1977Cover" component={Y1977Cover} width={1080} height={1920} />
    <Composition id="VoyagerLong" component={VoyagerLong} durationInFrames={VLONG_FRAMES} fps={60} width={1920} height={1080} />
    <Still id="VoyagerThumbA" component={VoyagerThumbA} width={1280} height={720} />
    <Still id="VoyagerThumbB" component={VoyagerThumbB} width={1280} height={720} />
    <Still id="VoyagerThumbC" component={VoyagerThumbC} width={1280} height={720} />
    <Composition id="SpaceDC" component={SpaceDCShort} durationInFrames={SPACEDC_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="SpaceDCCover" component={SpaceDCCover} width={1080} height={1920} />
    <Composition id="SuperIce" component={SuperIceShort} durationInFrames={SUPERICE_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="SuperIceCover" component={SuperIceCover} width={1080} height={1920} />
    <Composition id="Pisa" component={PisaShort} durationInFrames={PISA_FRAMES} fps={60} width={1080} height={1920} />
    <Still id="PisaCover" component={PisaCover} width={1080} height={1920} />
    <Still id="MammothRigTest" component={MammothRigTest} width={1080} height={1920} />
    <Still id="BugRigSheet" component={BugRigSheet} width={1080} height={1920} />
    <Composition id="PlasticHookAfter" component={PlasticHookAfter} durationInFrames={HOOK_V2_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="PlasticHookRig" component={PlasticHookAfter} defaultProps={{V: 2}} durationInFrames={HOOK_V2_FRAMES} fps={60} width={1080} height={1920} />
    <Composition id="BlackBoxLong" component={BlackBoxLong} durationInFrames={BBL_FRAMES} fps={60} width={1920} height={1080} />
    <Still id="BlackBoxThumbA" component={BlackBoxThumbA} width={1280} height={720} />
    <Still id="BlackBoxThumbB" component={BlackBoxThumbB} width={1280} height={720} />
    <Still id="BlackBoxThumbC" component={BlackBoxThumbC} width={1280} height={720} />
  </>
);
