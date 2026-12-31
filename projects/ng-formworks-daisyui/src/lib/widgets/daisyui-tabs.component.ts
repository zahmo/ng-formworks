import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { JsonSchemaFormService } from '@ng-formworks/core';
import { Subscription } from 'rxjs';



@Component({
    // tslint:disable-next-line:component-selector
    selector: 'daisyui-tabs-widget',
    template: `
<div [class]="options?.labelHtmlClass || ''">
  <ng-container *ngFor="let item of layoutNode?.items; let i = index">
    
    <!-- Active / Normal Tab -->
    <a *ngIf="showAddTab || item.type != '$ref'"
      [class]="(options?.itemLabelHtmlClass || '') + (selectedItem === i ?
        (' ' + (options?.activeClass || '') + ' ' + (options?.style?.selected || '')) :
        (' ' + options?.style?.unselected))"
      (click)="select(i)">
      
      <input type="radio"
        *ngIf="options?.tabMode=='oneOfMode'"
        name="tabSelection"
        [(ngModel)]="selectedItem"
        [class]="options?.widget_radioClass || ''"
        [value]="i"
        (change)="select(i)" />
        
      <span
        [class]="selectedItem === i ? (' ' + options?.activeClass + ' ' + options?.style?.selected) :
        (' ' + options?.style?.unselected)">
        {{setTabTitle(item, i)}}
      </span>
    </a>

    <!-- Show add tab as disabled if max items reached -->  
    <a *ngIf="!showAddTab && item.type == '$ref'"
      [class]="(options?.itemLabelHtmlClass || '') + (selectedItem === i ?
        (' ' + (options?.activeClass || '') + ' ' + (options?.style?.selected || '')) :
        (' ' + options?.style?.unselected))"> 
      <span
        [class]="selectedItem === i ? (' ' + options?.activeClass + ' ' + options?.style?.selected) :
        (' ' + options?.style?.unselected)">         
        <button disabled>
          {{setTabTitle(item, i)}}
        </button>
      </span>      
    </a>

  </ng-container>
</div>


    <!--
    <div class="tabs tabs-boxed">
  <a class="tab">Tab 1</a> 
  <a class="tab tab-active">Tab 2</a> 
  <a class="tab">Tab 3</a>
</div>
-->

    <div *ngFor="let layoutItem of layoutNode?.items; let i = index"
      [class]="(options?.htmlClass || '') + (selectedItem != i?' ngf-hidden':'')">
      <ng-container *ngIf="options?.tabMode=='oneOfMode'">
        <select-framework-widget *ngIf="selectedItem === i"
          [class]="(options?.fieldHtmlClass || '') +
            ' ' + (options?.activeClass || '') +
            ' ' + (options?.style?.selected || '')"
          [dataIndex]="layoutNode?.dataType === 'array' ? (dataIndex || []).concat(i) : dataIndex"
          [layoutIndex]="(layoutIndex || []).concat(i)"
          [layoutNode]="layoutItem"></select-framework-widget>
      </ng-container>
      <ng-container *ngIf="options?.tabMode != 'oneOfMode'">
        <!--hide the add item button -->
        <select-framework-widget *ngIf="layoutItem.type != '$ref'"
          [class]="(options?.fieldHtmlClass || '') +
            ' ' + (options?.activeClass || '') +
            ' ' + (options?.style?.selected || '')"
          [dataIndex]="layoutNode?.dataType === 'array' ? (dataIndex || []).concat(i) : dataIndex"
          [layoutIndex]="(layoutIndex || []).concat(i)"
          [layoutNode]="layoutItem"></select-framework-widget>
      </ng-container>
    </div>`,
    styles: [` a { cursor: pointer; }
      .ngf-hidden{display:none}
       `],
    standalone: false
})
export class DaisyUITabsComponent implements OnInit,OnChanges {
  options: any;
  itemCount: number;
  selectedItem = 0;
  showAddTab = true;
  @Input() layoutNode: any;
  @Input() layoutIndex: number[];
  @Input() dataIndex: number[];

  constructor(
    private jsf: JsonSchemaFormService,
    private cdr:ChangeDetectorRef
  ) { }
  dataChangesSubs:Subscription;
  ngOnInit() {
    this.options = this.layoutNode.options || {};
    if(this.options.selectedTab){
      this.selectedItem = this.options.selectedTab;
    }
    this.itemCount = this.layoutNode.items.length - 1;
    this.updateControl();
    //TODO review/test-introduced to fix dynamic titles not updating
    //when their conditional linked field is destroyed
    //-forces change detection!
    //-commented out, causing other issues
    this.jsf.dataChanges.subscribe((val)=>{
      //this.cdr.detectChanges();
  })
  }

  ngOnChanges(changes: SimpleChanges): void {
    //check added to fix selected tab not jumping to add Tab
    //when tab is removed
    //console.log(`itemCount:${this.itemCount} lnnumItems:${this.layoutNode.items.length}`);
    if(this.itemCount == this.layoutNode.items?.length){
      this.selectedItem = this.selectedItem==this.layoutNode.items.length-1?
      Math.max(0,this.selectedItem-1):this.selectedItem;
    }
    this.updateControl();
    //this.itemCount = this.layoutNode.items.length - 1;
  }

  select(index) {
    const layoutNode = this.layoutNode;
    this.itemCount = this.layoutNode.items.length - 1;
    const lastItem = this.layoutNode.items[this.layoutNode.items.length - 1];
    if (this.layoutNode.items[index].type === '$ref' &&
      this.itemCount < (lastItem.options.maxItems || 1000)) {
      this.itemCount = this.layoutNode.items.length;
      this.jsf.addItem({
        layoutNode: this.layoutNode.items[index],
        layoutIndex: this.layoutIndex.concat(index),
        dataIndex: this.dataIndex.concat(index)
      });
      this.updateControl();
    }
    this.selectedItem = index;
  }

  updateControl() {
    this.itemCount = this.layoutNode.items.length - 1;
    const lastItem = this.layoutNode.items[this.layoutNode.items.length - 1];
    this.showAddTab = lastItem.type === '$ref' &&
      this.itemCount < (lastItem.options.maxItems || 1000);
  }

  setTabTitle(item: any, index: number): string {
    return this.jsf.setArrayItemTitle(this, item, index);
  }

  ngOnDestroy(): void {
    this.dataChangesSubs?.unsubscribe();
  }
}
