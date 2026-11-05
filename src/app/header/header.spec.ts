import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { User } from '../services/user';
import { Header } from './header';

@Component({ selector: 'app-test-route', template: '' })
class TestRoute {}

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;
  let userService: User;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([{ path: 'login', component: TestRoute }])],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    userService = TestBed.inject(User);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows login and registration links when signed out', () => {
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const links = Array.from(element.querySelectorAll('a')).map(link => link.textContent?.trim());

    expect(links).toContain('Zaloguj się');
    expect(links).toContain('Zarejestruj się');
  });

  it('shows the signed-in user and logs them out', () => {
    userService.currentUser.set({
      id: 'user-1',
      name: 'Ala',
      email: 'ala@example.com',
      role: 'admin',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Cześć, Ala');

    const logoutButton: HTMLButtonElement = fixture.nativeElement.querySelector('.header__logout');
    logoutButton.click();
    fixture.detectChanges();

    expect(userService.currentUser()).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Zaloguj się');
  });
});
