import '@testing-library/jest-dom/vitest'

// jsdom não implementa estas APIs do navegador; versões mínimas para os testes.
window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    addEventListener() {},
    removeEventListener() {},
    onchange: null,
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  }) as MediaQueryList
window.scrollTo = (() => {}) as typeof window.scrollTo
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
}
Element.prototype.scrollTo ??= function () {}
Element.prototype.scrollBy ??= function () {}
Element.prototype.scrollIntoView ??= function () {}
