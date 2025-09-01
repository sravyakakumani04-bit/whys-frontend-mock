// src/navigation/types.ts
import type { NavigatorScreenParams } from '@react-navigation/native';


export type TabParamList = {
  Record: undefined;
  History: undefined;
  
};

export type RootStackParamList = {
  Splash: undefined;
  Tabs: NavigatorScreenParams<TabParamList>;
  Home: undefined;
  Detail :{
    name: string;   // display title
    uri: string;    // file://... path to the recording
  };
};
