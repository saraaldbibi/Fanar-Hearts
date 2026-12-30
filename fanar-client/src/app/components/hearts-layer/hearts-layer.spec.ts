import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HeartsLayer } from './hearts-layer';

describe('HeartsLayer', () => {
  let component: HeartsLayer;
  let fixture: ComponentFixture<HeartsLayer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeartsLayer],
    }).compileComponents();

    fixture = TestBed.createComponent(HeartsLayer);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
