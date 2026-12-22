import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'itemCount',
  standalone: true,
})
export class ItemCountPipe implements PipeTransform {
  transform(count: number): string {
    const lastTwoDigits = count % 100;
    const lastDigit = count % 10;

    if (count === 1) {
      return '1 produkt';
    }

    const noun = lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)
      ? 'produkty'
      : 'produktów';

    return `${count} ${noun}`;
  }
}
