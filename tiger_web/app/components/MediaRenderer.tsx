import React from 'react';
import ProtectedImage from './ProtectedImage';
import ProtectedVideo from './ProtectedVideo';

interface MediaItem {
  src?: string;
  alt?: string;
  title?: string;
  type?: 'image' | 'video';
  left?: { src: string; alt: string; title: string };
  right?: { src: string; alt: string; title: string };
}

interface MediaRendererProps {
  item: MediaItem;
  index: number;
}

const MediaRenderer: React.FC<MediaRendererProps> = ({ item, index }) => {
  // 双图对比布局
  if (item.left && item.right) {
    return (
      <div className="grid md:grid-cols-2 gap-8">
        <div className="flex flex-col items-center">
          <ProtectedImage
            src={item.left.src}
            alt={item.left.alt}
            className="w-4/5 mx-auto rounded-lg shadow-2xl mb-4"
          />
          <span className="font-semibold text-black text-lg text-center">{item.left.title}</span>
        </div>
        <div className="flex flex-col items-center">
          <ProtectedImage
            src={item.right.src}
            alt={item.right.alt}
            className="w-4/5 mx-auto rounded-lg shadow-2xl mb-4"
          />
          <span className="font-semibold text-black text-lg text-center">{item.right.title}</span>
        </div>
      </div>
    );
  }

  // 视频
  if (item.type === 'video' || (item.src && item.src.endsWith('.mp4'))) {
    return (
      <div className="flex flex-col items-center">
        <ProtectedVideo
          src={item.src || ''}
          className="w-4/5 mx-auto rounded-lg shadow-2xl mb-4"
        />
        {item.title && (
          <span className="font-semibold text-black text-lg text-center">{item.title}</span>
        )}
      </div>
    );
  }

  // 单图
  return (
    <div className="flex flex-col items-center">
      <ProtectedImage
        src={item.src || ''}
        alt={item.alt || ''}
        className="w-4/5 mx-auto rounded-lg shadow-2xl mb-4"
      />
      {item.title && (
        <span className="font-semibold text-black text-lg text-center">{item.title}</span>
      )}
    </div>
  );
};

export default MediaRenderer;

