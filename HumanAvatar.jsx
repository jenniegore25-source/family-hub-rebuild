import React, { useEffect, useMemo, useRef, useState } from 'react';
import '@google/model-viewer';

/**
 * Displays an authored human GLB asset. No procedural, emoji, icon, initials,
 * geometric or static-photo fallback is permitted.
 *
 * `modelAssetId` is a filename stored in profiles.settings.family_hub.avatar.
 * Assets are served locally from /avatars/; family appearance is not sent to
 * a third-party avatar service.
 */
export default function HumanAvatar({ avatar, name, className = '' }) {
  const viewerRef = useRef(null);
  const [animations, setAnimations] = useState([]);
  const [selectedAnimation, setSelectedAnimation] = useState('');
  const [modelState, setModelState] = useState('loading');

  const modelUrl = useMemo(() => {
    const id = avatar?.modelAssetId;
    if (!id || typeof id !== 'string' || !/^[a-zA-Z0-9_-]+\.glb$/.test(id)) return null;
    return `/avatars/${id}`;
  }, [avatar?.modelAssetId]);

  useEffect(() => {
    setAnimations([]);
    setSelectedAnimation('');
    setModelState('loading');
    const viewer = viewerRef.current;
    if (!viewer || !modelUrl) return undefined;

    const onLoad = () => {
      const clips = Array.isArray(viewer.availableAnimations) ? viewer.availableAnimations : [];
      setAnimations(clips);
      const preferred = clips.find((clip) => /idle|stand/i.test(clip)) || clips[0] || '';
      setSelectedAnimation(preferred);
      setModelState('ready');
    };
    const onError = () => setModelState('error');
    viewer.addEventListener('load', onLoad);
    viewer.addEventListener('error', onError);
    if (viewer.loaded) onLoad();
    return () => {
      viewer.removeEventListener('load', onLoad);
      viewer.removeEventListener('error', onError);
    };
  }, [modelUrl]);

  if (!modelUrl) {
    return (
      <div className={`human-model-unavailable ${className}`} role="status">
        <b>Human model not installed yet</b>
        <small>The real 3D character file will appear here when the rigged model is ready.</small>
      </div>
    );
  }

  return (
    <div className={`human-model-stage ${className}`}>
      <model-viewer
        ref={viewerRef}
        src={modelUrl}
        alt={`3D human character for ${name || 'family member'}`}
        camera-controls
        auto-rotate
        rotation-per-second="12deg"
        shadow-intensity="0.7"
        exposure="1"
        environment-image="neutral"
        interaction-prompt="none"
        loading="lazy"
        reveal="auto"
        autoplay={Boolean(selectedAnimation)}
        animation-name={selectedAnimation || undefined}
        style={{ width: '100%', height: '100%', minHeight: '150px', background: 'transparent' }}
      />
      {modelState === 'error' && <div className="human-model-message" role="alert">The 3D model could not load. Check that its GLB file is installed in public/avatars.</div>}
      {modelState === 'ready' && animations.length > 0 && (
        <label className="human-model-animation">Animation
          <select value={selectedAnimation} onChange={(event) => setSelectedAnimation(event.target.value)}>
            {animations.map((clip) => <option key={clip} value={clip}>{clip}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}
