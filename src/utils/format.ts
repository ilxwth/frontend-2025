export type SlideObjectRef = { id: string; color?: string };

export function logTitleChange(title: string): void {
  console.log(`Новое название: ${title}`);
}

export function logObjectClick(obj: SlideObjectRef): void {
  console.log(`Выбран объект id=${obj.id}, color=${obj.color ?? 'N/A'}`);
}

export function logSlideClick(slide: { id: string }, index: number): void {
  console.log(`Выбран слайд: id=${slide.id}, index=${index}`);
}

export function logAction(name: string): void {
  console.log(`Действие: ${name}`);
}
