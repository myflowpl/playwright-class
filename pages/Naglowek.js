// Nagłówek wspólny dla wszystkich stron Księgarni (komponent)
export class Naglowek {
  constructor(page) {
    this.licznikKoszyka = page.getByTestId('cart-count');
    this.linkKoszyk = page.getByRole('link', { name: /Koszyk/ });
  }

  async przejdzDoKoszyka() {
    await this.linkKoszyk.click();
  }
}
