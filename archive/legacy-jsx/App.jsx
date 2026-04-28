import React, { useState } from 'react';
import './styles.css';

import SlideView from './components/SlideView';
import ToolbarButton from './components/ToolbarButton';

import {
  slides as initialSlides,
  presentationTitle,
  toolbarActions,
} from './data';
import { logTitleChange, logSlideClick, logObjectClick } from './utils/format';

export default function App() {
  const [title, setTitle] = useState(presentationTitle);
  const [slides] = useState(initialSlides);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleTitleChange = e => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    logTitleChange(newTitle);
  };

  const handleSlideClick = index => {
    setActiveIndex(index);
    logSlideClick(slides[index], index);
  };

  const handleObjectClick = obj => {
    logObjectClick(obj);
  };

  const activeSlide = slides[activeIndex];

  return (
    <div className="app-root">
      <header className="header">
        <input
          className="title-input"
          value={title}
          onChange={handleTitleChange}
          aria-label="Название презентации"
        />

        <div className="toolbar">
          {toolbarActions.map(action => (
            <ToolbarButton key={action} label={action} />
          ))}
        </div>
      </header>

      <main className="container">
        <section className="main-area">
          <aside className="sidebar">
            <h4>Слайды</h4>
            <div className="thumbnails">
              {slides.map((slide, index) => (
                <div
                  key={slide.id}
                  onClick={() => handleSlideClick(index)}
                  className={index === activeIndex ? 'active-thumbnail' : ''}
                >
                  <SlideView
                    slide={slide}
                    isThumbnail
                    index={index + 1}
                    onObjectClick={handleObjectClick}
                  />
                </div>
              ))}
            </div>
          </aside>

          <div className="workspace">
            <SlideView slide={activeSlide} onObjectClick={handleObjectClick} />
          </div>
        </section>
      </main>

      <footer className="footer">
        Presentation Maker — статичный интерфейс
      </footer>
    </div>
  );
}
