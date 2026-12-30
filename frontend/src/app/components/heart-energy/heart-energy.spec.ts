import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeartEnergy } from './heart-energy';

describe('HeartEnergy', () => {
  let component: HeartEnergy;
  let fixture: ComponentFixture<HeartEnergy>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeartEnergy],
    }).compileComponents();

    fixture = TestBed.createComponent(HeartEnergy);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
