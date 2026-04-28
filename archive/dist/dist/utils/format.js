export function logTitleChange(title) {
  console.log(`[Presentation] Title changed: ${title}`);
}
export function logObjectClick(obj) {
  console.log(
    `[Presentation] Object clicked: id=${obj.id}, color=${obj.color}`
  );
}
export function logSlideClick(slide, index) {
  console.log(`[Presentation] Slide clicked: id=${slide.id}, index=${index}`);
}
export function logAction(name) {
  console.log(`[Presentation] Action: ${name}`);
}
