import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let component: HeaderComponent;
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have a top bar with links', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.top-bar')).toBeTruthy();
    expect(compiled.querySelector('.top-links a').textContent).toContain('Buscar una tienda');
  });

  it('should have a logo', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.logo img')).toBeTruthy();
  });

  it('should have a search input', () => {
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('.search input')).toBeTruthy();
  });
});
