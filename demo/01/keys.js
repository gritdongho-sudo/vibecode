// 앱 화면을 누른 뒤에도 방향키로 강의 화면을 넘길 수 있게 한다
addEventListener('keydown', e => {
  if (!e.target.closest?.('input,select') && ['ArrowRight', 'ArrowLeft', 'PageUp', 'PageDown'].includes(e.key))
    parent.postMessage({ lessonKey: e.key }, '*');
});
