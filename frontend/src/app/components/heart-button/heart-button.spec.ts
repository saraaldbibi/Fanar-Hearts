import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeartButton } from './heart-button';

describe('HeartButton', () => {
  let component: HeartButton;
  let fixture: ComponentFixture<HeartButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeartButton],
    }).compileComponents();

    fixture = TestBed.createComponent(HeartButton);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
