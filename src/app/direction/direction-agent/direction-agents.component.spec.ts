import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DirectionAgentsComponent } from './direction-agents.component';

describe('AgentComponent', () => {
  let component: DirectionAgentsComponent;
  let fixture: ComponentFixture<DirectionAgentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DirectionAgentsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DirectionAgentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
