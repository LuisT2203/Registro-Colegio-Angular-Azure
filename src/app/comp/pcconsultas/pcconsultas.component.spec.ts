import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PCConsultasComponent } from './pcconsultas.component';

describe('PCConsultasComponent', () => {
  let component: PCConsultasComponent;
  let fixture: ComponentFixture<PCConsultasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PCConsultasComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(PCConsultasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
