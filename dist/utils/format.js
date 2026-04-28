export function logTitleChange(title) {
    console.log(`Новое название: ${title}`);
}
export function logObjectClick(obj) {
    console.log(`Выбран объект id=${obj.id}, color=${obj.color ?? 'N/A'}`);
}
export function logSlideClick(slide, index) {
    console.log(`Выбран слайд: id=${slide.id}, index=${index}`);
}
export function logAction(name) {
    console.log(`Действие: ${name}`);
}
