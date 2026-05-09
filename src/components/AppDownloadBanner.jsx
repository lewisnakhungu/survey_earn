import React from 'react';

export default function AppDownloadBanner({ style }) {
  return (
    <div 
      className="app-download-banner" 
      onClick={() => window.open('https://play.google.com/store/apps/details?id=com.payingsurveys.workonlinetasks', '_blank')}
      style={style}
    >
      <div className="app-download-content">
        <div className="app-download-icon">📱</div>
        <div className="app-download-text">
          <div className="app-download-title">Download Our App Now</div>
          <div className="app-download-sub">Complete surveys and tasks on the go</div>
        </div>
      </div>
      <button className="app-download-btn">Download Now</button>
    </div>
  );
}
