import React from 'react';

interface ProtectedVideoProps {
  src: string;
  className?: string;
  title?: string;
  onError?: (e: React.SyntheticEvent<HTMLVideoElement, Event>) => void;
}

const ProtectedVideo: React.FC<ProtectedVideoProps> = ({ src, className, title, onError }) => {
  const handleContextMenu = (e: React.MouseEvent<HTMLVideoElement>) => {
    e.preventDefault();
    return false;
  };

  const handleDragStart = (e: React.DragEvent<HTMLVideoElement>) => {
    e.preventDefault();
    return false;
  };

  return (   
    <video
      src={src}
      controls
      controlsList="nodownload"
      disablePictureInPicture
      className={className}
      onError={onError}
      onContextMenu={handleContextMenu}
      onDragStart={handleDragStart}
      draggable={false}
      style={{ userSelect: 'none', WebkitUserSelect: 'none' }}
    >
      您的浏览器不支持视频播放。
    </video>
  );
};

export default ProtectedVideo;

