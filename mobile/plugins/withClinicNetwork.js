const { withAndroidManifest, withMainActivity } = require('expo/config-plugins');

/**
 * Prepares the Android build for the clinic LAN:
 * - allows plain HTTP to the clinic server (http://<LAN-IP>:8080),
 * - enables RTL support,
 * - forces the Arabic RTL layout direction before React Native starts.
 */
module.exports = function withClinicNetwork(config) {
  config = withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    const application = manifest.application && manifest.application[0];
    if (application) {
      application.$['android:usesCleartextTraffic'] = 'true';
      application.$['android:supportsRtl'] = 'true';
    }
    return cfg;
  });

  config = withMainActivity(config, (cfg) => {
    let contents = cfg.modResults.contents;
    if (!contents.includes('RCTI18nUtil_forceRTL')) {
      const prelude = [
        '    getSharedPreferences("com.facebook.react.modules.i18nmanager.I18nUtil", MODE_PRIVATE)',
        '      .edit()',
        '      .putBoolean("RCTI18nUtil_forceRTL", true)',
        '      .apply()',
        '',
      ].join('\n');
      if (contents.includes('super.onCreate(null)')) {
        contents = contents.replace('super.onCreate(null)', `${prelude}    super.onCreate(null)`);
      } else {
        throw new Error('withClinicNetwork: super.onCreate(null) not found in MainActivity');
      }
    }
    cfg.modResults.contents = contents;
    return cfg;
  });

  return config;
};
