export const presentationTitle = 'Моя презентация';
export const toolbarActions = [
  'Добавить текст',
  'Добавить изображение',
  'Изменить фон',
  'Удалить объект',
  'Настройки',
];
export const slides = [
  {
    id: 's1',
    title: 'Слайд 1',
    background: '#f6d365',
    objects: [
      { id: 'o1', type: 'text', content: 'Заголовок слайда', color: '#ffffff' },
      {
        id: 'o2',
        type: 'image',
        content: 'https://source.unsplash.com/collection/190727/400x300',
        color: '#ffffff',
      },
      {
        id: 'o3',
        type: 'text',
        content: 'Подпись под изображением',
        color: '#ffffff',
      },
    ],
  },
  {
    id: 's2',
    title: 'Слайд 2',
    background: '#a3d8f4',
    objects: [
      {
        id: 'o4',
        type: 'image',
        content: 'https://source.unsplash.com/random/400x300?sig=1',
        color: '#ffffff',
      },
      { id: 'o5', type: 'text', content: 'Некоторый текст', color: '#222222' },
      {
        id: 'o6',
        type: 'image',
        content: 'https://source.unsplash.com/random/300x200?sig=2',
        color: '#ffffff',
      },
    ],
  },
  {
    id: 's3',
    title: 'Слайд 3',
    background: '#dfe7ec',
    objects: [
      { id: 'o7', type: 'text', content: 'Колонка слева', color: '#333333' },
      { id: 'o8', type: 'text', content: 'Колонка справа', color: '#333333' },
    ],
  },
  {
    id: 's4',
    title: 'Слайд 4',
    background: '#ffe29f',
    objects: [
      {
        id: 'o9',
        type: 'image',
        content: 'https://source.unsplash.com/random/350x250?sig=3',
        color: '#ffffff',
      },
      { id: 'o10', type: 'text', content: 'Пример подписи', color: '#000000' },
      { id: 'o11', type: 'text', content: 'Ещё текст', color: '#000000' },
    ],
  },
  {
    id: 's5',
    title: 'Слайд 5',
    background: '#f5576c',
    objects: [
      { id: 'o12', type: 'text', content: 'Финальный слайд', color: '#ffffff' },
      {
        id: 'o13',
        type: 'image',
        content: 'https://source.unsplash.com/random/400x300?sig=4',
        color: '#ffffff',
      },
    ],
  },
];
