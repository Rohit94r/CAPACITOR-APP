import { App } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';

export const initializeCapacitor = async () => {
  if (typeof window !== 'undefined') {
    try {
      await StatusBar.setStyle({ style: Style.Light });
      await StatusBar.setBackgroundColor({ color: '#ffffff' });
      
      await SplashScreen.hide();

      App.addListener('backButton', ({ canGoBack }) => {
        if (!canGoBack || window.location.pathname === '/') {
          App.exitApp();
        } else {
          window.history.back();
        }
      });
    } catch (error) {
      console.log('Capacitor initialization skipped (web mode)');
    }
  }
};

export const isNativePlatform = () => {
  if (typeof window === 'undefined') return false;
  return (window as any).Capacitor?.isNativePlatform() || false;
};
