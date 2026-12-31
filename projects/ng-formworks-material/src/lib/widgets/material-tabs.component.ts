import { ChangeDetectorRef, Component, Input, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { JsonSchemaFormService } from '@ng-formworks/core';
import { memoize } from 'lodash-es';

@Component({
  // tslint:disable-next-line:component-selector
  selector: 'material-tabs-widget',
  template: `
    <nav mat-tab-nav-bar [tabPanel]="tabPanel"
      [attr.aria-label]="options?.label || layoutNode.options?.title || ''"
      [style.width]="'100%'">
      
        <a mat-tab-link *ngFor="let item of layoutNode?.items; let i = index"
          [active]="selectedItem === i"
          (click)="select(i)"
		  [disabled]="!showAddTab && item.type == '$ref'"
		  >
          <!--   
          <input 
			  type="radio" 
			  name="tabSelection" 
			  [(ngModel)]="selectedItem" 
			  [value]="i" 
			  (change)="select(i)" class="mat-mdc-radio-button" />
			  {{ setTabTitle(item, i) }}
			-->
        <mat-radio-button *ngIf="options?.tabMode=='oneOfMode'"
          [checked]="selectedItem === i" 
          [value]="i"
          >
        </mat-radio-button>

          <span
            [innerHTML]="setTabTitle(item, i)"></span>
                  
        </a>

        
    </nav>
        <mat-tab-nav-panel #tabPanel>
          <div *ngFor="let layoutItem of layoutNode?.items; let i = index" 
            [class]="(options?.htmlClass || '') + (selectedItem != i?' ngf-hidden':'')">
               <!--for now the only difference between oneOfMode and the default 
                is that oneOfMode uses the *ngIf="selectedItem === i" clause, which automatically
                destroys the tabs that are not rendered while default mode only hide them
                the upshot is that only the active tabs value will be used
              -->
            <ng-container *ngIf="options?.tabMode=='oneOfMode'">
              <select-framework-widget *ngIf="selectedItem === i"
                [class]="(options?.fieldHtmlClass || '') + ' ' + (options?.activeClass || '') + ' ' + (options?.style?.selected || '')"
                [dataIndex]="layoutNode?.dataType === 'array' ? (dataIndex || []).concat(i) : dataIndex"
                [layoutIndex]="(layoutIndex || []).concat(i)"
                [layoutNode]="layoutItem"></select-framework-widget>
             </ng-container>   
            <ng-container *ngIf="options?.tabMode !='oneOfMode'">
			<!--
              <select-framework-widget
                [class]="(options?.fieldHtmlClass || '') + ' ' + (options?.activeClass || '') + ' ' + (options?.style?.selected || '')"
                [dataIndex]="layoutNode?.dataType === 'array' ? (dataIndex || []).concat(i) : dataIndex"
                [layoutIndex]="(layoutIndex || []).concat(i)"
                [layoutNode]="layoutItem"></select-framework-widget>
              
			--> 
          
			<!--hide the add item button -->

                
              
            
            <select-framework-widget *ngIf="layoutItem.type != '$ref'"
               [class]="(options?.fieldHtmlClass || '') + ' ' + (options?.activeClass || '') + ' ' + (options?.style?.selected || '')"
              [dataIndex]="getSelectFrameworkInputs(layoutItem,i).dataIndex"
              [layoutIndex]="getSelectFrameworkInputs(layoutItem,i).layoutIndex"
              [layoutNode]="layoutItem">
            </select-framework-widget> 
             </ng-container>  
            
          </div>
        </mat-tab-nav-panel>

`,
    styles: [` a { cursor: pointer; } 
            .ngf-hidden{display:none}
      `]
})
export class MaterialTabsComponent implements OnInit,OnChanges,OnChanges {
  options: any;
  itemCount: number;
  selectedItem = 0;
  showAddTab = true;
  @Input() layoutNode: any;
  @Input() layoutIndex: number[];
  @Input() dataIndex: number[];

  constructor(
    private jsf: JsonSchemaFormService,
    private cdr: ChangeDetectorRef
  ) { }
  @Input() memoizationEnabled:boolean=true;

  ngOnInit() {
    this.options = this.layoutNode.options || {};
    if(this.options.selectedTab){
      this.selectedItem = this.options.selectedTab;
    }
    this.itemCount = this.layoutNode.items.length - 1;
    this.updateControl();
  }

  ngOnChanges(changes: SimpleChanges): void {
    //check added to fix selected tab not jumping to add Tab
    //when tab is removed
    if(this.itemCount == this.layoutNode.items?.length){
      this.selectedItem = this.selectedItem==this.layoutNode.items.length-1?
      Math.max(0,this.selectedItem-1):this.selectedItem;
    }
    if (changes['layout'] || changes['dataIndex'] || changes['layoutIndex']) {
      this._getSelectFrameworkInputsMemoized.cache.clear();

    }
    this.updateControl();
    //this.itemCount = this.layoutNode().items.length - 1;
  }
  select(index) {
    const layoutNode = this.layoutNode;
    this.itemCount = this.layoutNode.items.length - 1;
    const lastItem = this.layoutNode.items[this.layoutNode.items.length - 1];
    if (layoutNode.items[index].type === '$ref'  &&
      this.itemCount < (lastItem.options.maxItems || 1000)) {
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
    private _getSelectFrameworkInputsRaw = (layoutItem: any, i: number) => {
      const dataIndexValue = this.layoutNode?.dataType === 'array' ? (this.dataIndex || []).concat(i) : this.dataIndex
      const layoutIndexValue = (this.layoutIndex || []).concat(i);
  
      return {
        layoutNode: layoutItem,
        layoutIndex: layoutIndexValue,
        dataIndex:dataIndexValue
      };
    };
  
    // Define a separate function to hold the memoized version
    private _getSelectFrameworkInputsMemoized = memoize(
      this._getSelectFrameworkInputsRaw,
      (layoutItem: any, i: number) => {
        const layoutItemKey = layoutItem?.id ?? JSON.stringify(layoutItem);
        return `${layoutItemKey}-${i}`;
      }
    );
  
    // This is the public function that the template calls
    getSelectFrameworkInputs(layoutItem: any, i: number) {
      if (this.memoizationEnabled) {
        return this._getSelectFrameworkInputsMemoized(layoutItem, i);
      } else {
        return this._getSelectFrameworkInputsRaw(layoutItem, i);
      }
    }
}
