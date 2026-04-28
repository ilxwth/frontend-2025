import type { Slide } from './types.js';

export const presentationTitle: string = 'Моя презентация';

export const toolbarActions: string[] = [
  'Добавить текст',
  'Добавить изображение',
  'Изменить фон',
  'Удалить объект',
  'Настройки',
];

export const slides: Slide[] = [
  {
    id: 's1',
    title: 'Слайд 1',
    background: { type: 'color', value: '#ffdea0' },
    elements: [
      {
        id: 'o1',
        type: 'text',
        text: 'Как не объесться бананов',
        style: { color: '#ffffff' },
        position: { x: 40, y: 28 },
        size: { width: 620, height: 56 },
      },
      {
        id: 'o2',
        type: 'image',
        src: 'https://avatars.mds.yandex.net/get-mpic/1539743/2a0000019543b19f8173e2107661fa5d94d8/9hq',
        position: { x: 40, y: 100 },
        size: { width: 320, height: 200 },
        color: '#ffffff',
      },
      {
        id: 'o3',
        type: 'text',
        text: 'Потенциальный противник',
        style: { color: '#ffffff' },
        position: { x: 40, y: 312 },
        size: { width: 320, height: 36 },
      },
    ],
  },
  {
    id: 's2',
    title: 'Слайд 2',
    background: { type: 'color', value: '#dca3f4' },
    elements: [
      {
        id: 'o4',
        type: 'image',
        src: 'https://img.freepik.com/premium-photo/one-banana-isolated-white-background-top-view-flat-lay_438009-4982.jpg',
        position: { x: 420, y: 80 },
        size: { width: 360, height: 240 },
        color: '#ffffff',
      },
      {
        id: 'o5',
        type: 'text',
        text: 'Эволюция бананов - их новая стратегия',
        style: { color: '#222222' },
        position: { x: 60, y: 100 },
        size: { width: 320, height: 44 },
      },
      {
        id: 'o6',
        type: 'image',
        src: 'https://img.freepik.com/premium-photo/bunch-bananas-isolated-white_88281-1852.jpg?semt=ais_hybrid&w=740',
        position: { x: 60, y: 160 },
        size: { width: 260, height: 180 },
        color: '#ffffff',
      },
    ],
  },
  {
    id: 's3',
    title: 'Слайд 3',
    background: { type: 'color', value: '#ffe09d' },
    elements: [
      {
        id: 'o7',
        type: 'text',
        text: 'Плюсы',
        style: { color: '#333333' },
        position: { x: 60, y: 80 },
        size: { width: 420, height: 240 },
      },
      {
        id: 'o8',
        type: 'text',
        text: 'Минусы',
        style: { color: '#333333' },
        position: { x: 500, y: 80 },
        size: { width: 420, height: 240 },
      },
    ],
  },
  {
    id: 's4',
    title: 'Слайд 4',
    background: { type: 'color', value: '#ff9f9f' },
    elements: [
      {
        id: 'o9',
        type: 'image',
        src: 'https://img.freepik.com/premium-photo/peeled-banana-white-background_317399-1593.jpg?semt=ais_hybrid',
        position: { x: 60, y: 90 },
        size: { width: 360, height: 240 },
        color: '#ffffff',
      },
      {
        id: 'o10',
        type: 'text',
        text: 'Это банан',
        style: { color: '#000000' },
        position: { x: 60, y: 350 },
        size: { width: 360, height: 40 },
      },
      {
        id: 'o11',
        type: 'text',
        text: 'Ещё текст',
        style: { color: '#000000' },
        position: { x: 440, y: 90 },
        size: { width: 420, height: 80 },
      },
    ],
  },
  {
    id: 's5',
    title: 'Слайд 5',
    background: { type: 'color', value: '#c2c2c2' },
    elements: [
      {
        id: 'o12',
        type: 'text',
        text: 'Конец банану',
        style: { color: '#ffffff' },
        position: { x: 60, y: 60 },
        size: { width: 420, height: 60 },
      },
      {
        id: 'o13',
        type: 'image',
        src: 'https://img.freepik.com/premium-photo/peeled-ripe-banana-isolated-white-background_38535-119.jpg?semt=ais_hybrid',
        position: { x: 520, y: 120 },
        size: { width: 360, height: 260 },
        color: '#ffffff',
      },
    ],
  },
];
