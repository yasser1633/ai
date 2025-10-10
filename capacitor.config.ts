import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yourcompany.customerinvoice',
  appName: 'نظام إدارة العملاء والفواتير',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  android: {
    buildOptions: {
      keystorePath: './keystore.jks',
      keystorePassword: 'password',
      keystoreAlias: 'key',
      keystoreAliasPassword: 'password',
      releaseType: 'APK'
    }
  }
};

export default config;