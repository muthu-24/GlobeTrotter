export type RootStackParamList = {
  SessionRestore: undefined;
  Auth: undefined;
  MainTabs: undefined;
  CountryDetails: { countryCode: string };
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Favourites: undefined;
  Profile: undefined;
};
