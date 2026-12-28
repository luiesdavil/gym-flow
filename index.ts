import { registerRootComponent } from 'expo';
import { Platform } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
if(Platform.OS!=='web'){void SplashScreen.preventAutoHideAsync().catch(()=>{})}
registerRootComponent(App);
