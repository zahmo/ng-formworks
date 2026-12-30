import { Component, inject, input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { JsonSchemaFormService } from '@ng-formworks/core';

@Component({
    // tslint:disable-next-line:component-selector
    selector: 'material-checkbox-widget',
    template: `
    @if (boundControl && !showSlideToggle) {
      <mat-checkbox
        [formControl]="formControl"
        align="left"
        [color]="options?.color || 'primary'"
        [id]="'control' + layoutNode()?._id"
        labelPosition="after"
        [name]="controlName"
        (blur)="options.showErrors = true">
        @if (options?.title) {
          <span
            class="checkbox-name"
            [style.display]="options?.notitle ? 'none' : ''"
          [innerHTML]="layoutNode().options?.title"></span>
        }
      </mat-checkbox>
    }
    @if (!boundControl && !showSlideToggle) {
      <mat-checkbox
        align="left"
        [color]="options?.color || 'primary'"
        [disabled]="controlDisabled || options?.readonly"
        [id]="'control' + layoutNode()?._id"
        labelPosition="after"
        [name]="controlName"
        [checked]="isChecked"
        (blur)="options.showErrors = true"
        (change)="updateValue($event)">
        @if (options?.title) {
          <span
            class="checkbox-name"
            [style.display]="options?.notitle ? 'none' : ''"
          [innerHTML]="layoutNode().options?.title"></span>
        }
      </mat-checkbox>
    }
    @if (boundControl && showSlideToggle) {
      <mat-slide-toggle
        [formControl]="formControl"
        align="left"
        [color]="options?.color || 'primary'"
        [id]="'control' + layoutNode()?._id"
        labelPosition="after"
        [name]="controlName"
        (blur)="options.showErrors = true">
        @if (options?.title) {
          <span
            class="checkbox-name"
            [style.display]="options?.notitle ? 'none' : ''"
          [innerHTML]="layoutNode().options?.title"></span>
        }
      </mat-slide-toggle>
    }
    @if (!boundControl && showSlideToggle) {
      <mat-slide-toggle
        align="left"
        [color]="options?.color || 'primary'"
        [disabled]="controlDisabled || options?.readonly"
        [id]="'control' + layoutNode()?._id"
        labelPosition="after"
        [name]="controlName"
        [checked]="isChecked"
        (blur)="options.showErrors = true"
        (change)="updateValue($event)">
        @if (options?.title) {
          <span
            class="checkbox-name"
            [style.display]="options?.notitle ? 'none' : ''"
          [innerHTML]="layoutNode().options?.title"></span>
        }
      </mat-slide-toggle>
    }
    @if (options?.showErrors && options?.errorMessage) {
      <mat-error
      [innerHTML]="options?.errorMessage"></mat-error>
    }`,
    styles: [`
    .checkbox-name { white-space: nowrap; }
    mat-error { font-size: 75%; }
  `],
    standalone: false
})
export class MaterialCheckboxComponent implements OnInit,OnDestroy {
  private jsf = inject(JsonSchemaFormService);

  formControl: AbstractControl;
  controlName: string;
  controlValue: any;
  controlDisabled = false;
  boundControl = false;
  options: any;
  trueValue: any = true;
  falseValue: any = false;
  showSlideToggle = false;
  readonly layoutNode = input<any>(undefined);
  readonly layoutIndex = input<number[]>(undefined);
  readonly dataIndex = input<number[]>(undefined);

  ngOnInit() {
    this.options = this.layoutNode().options || {};
    this.jsf.initializeControl(this, !this.options.readonly);
    if (this.controlValue === null || this.controlValue === undefined) {
      this.controlValue = false;
      //commented out-to test fix for https://github.com/zahmo/ng-formworks/issues/38
      //this.jsf.updateValue(this, this.falseValue);
    }
    const layoutNode = this.layoutNode();
    if (layoutNode.type === 'slide-toggle' ||
      layoutNode.format === 'slide-toggle'
    ) {
      this.showSlideToggle = true;
    }
  }

  updateValue(event) {
    this.options.showErrors = true;
    this.jsf.updateValue(this, event.checked ? this.trueValue : this.falseValue);
  }

  get isChecked() {
    return this.jsf.getFormControlValue(this) === this.trueValue;
  }

  ngOnDestroy () {
    this.jsf.updateValue(this, null);
  }
}
