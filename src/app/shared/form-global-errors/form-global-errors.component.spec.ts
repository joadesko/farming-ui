import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormGlobalErrorsComponent } from './form-global-errors.component';

describe('FormGlobalErrorsComponent', () => {
  let component: FormGlobalErrorsComponent;
  let fixture: ComponentFixture<FormGlobalErrorsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormGlobalErrorsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormGlobalErrorsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
