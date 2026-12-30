import { ChangeDetectorRef, Component, OnChanges, OnDestroy, OnInit, SimpleChanges, inject, input, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { JsonSchemaFormService } from '../json-schema-form.service';


@Component({
    // tslint:disable-next-line:component-selector
    selector: 'tabs-widget',
    template: `
    <ul
      [class]="options?.labelHtmlClass || ''">
      @for (item of layoutNode()?.items; track item; let i = $index) {
        <li
        [class]="(options?.itemLabelHtmlClass || '') + (selectedItem === i ?
          (' ' + (options?.activeClass || '') + ' ' + (options?.style?.selected || '')) :
          (' ' + options?.style?.unselected))"
          role="presentation"
          data-tabs>
          @if (showAddTab || item.type !== '$ref') {
            <a
           [class]="'nav-link' + (selectedItem === i ? (' ' + options?.activeClass + ' ' + options?.style?.selected) :
            (' ' + options?.style?.unselected))"
              (click)="select(i)">
              @if (options?.tabMode=='oneOfMode') {
                <input type="radio" [value]="i"
                  name="tabSelection"
                  [(ngModel)]="selectedItem"
                  [class]="(options?.widget_radioClass || '')"
                  [value]="i"
                  (change)="select(i)"
                  />
              }
              {{setTabTitle(item, i)}}
            </a>
          }
         <!-- show add tab as disabled if max items reached -->   
         @if (!showAddTab && item.type == '$ref') {
         <button class="nav-link"  type="button" role="tab" disabled>
           {{setTabTitle(item, i)}}
         </button>
          }
        </li>
      }
    </ul>
    
    @for (layoutItem of layoutNode()?.items; track layoutItem; let i = $index) {
      <div
        [class]="(options?.htmlClass || '') + (selectedItem != i?' ngf-hidden':'') ">
        <!--for now the only difference between oneOfMode and the default
        is that oneOfMode uses the *ngIf="selectedItem === i" clause, which automatically
        destroys the tabs that are not rendered while default mode only hide them
        the upshot is that only the active tabs value will be used
        -->
        @if (options?.tabMode=='oneOfMode') {
          @if (selectedItem === i) {
            <select-framework-widget
          [class]="(options?.fieldHtmlClass || '') +
            ' ' + (options?.activeClass || '') +
            ' ' + (options?.style?.selected || '')"
              [dataIndex]="layoutNode()?.dataType === 'array' ? (dataIndex() || []).concat(i) : dataIndex()"
              [layoutIndex]="(layoutIndex() || []).concat(i)"
            [layoutNode]="layoutItem"></select-framework-widget>
          }
        }
        @if (options?.tabMode !='oneOfMode') {
         <!--hide the add item button -->
        @if (layoutItem.type != '$ref') {
          <select-framework-widget
          [class]="(options?.fieldHtmlClass || '') +
            ' ' + (options?.activeClass || '') +
            ' ' + (options?.style?.selected || '')"
            [dataIndex]="layoutNode()?.dataType === 'array' ? (dataIndex() || []).concat(i) : dataIndex()"
            [layoutIndex]="(layoutIndex() || []).concat(i)"
          [layoutNode]="layoutItem"></select-framework-widget>
        }
      }
      </div>
    }`,
    styles: [` a { cursor: pointer; } 
        .ngf-hidden{display:none}
      `],
    standalone: false
})
export class TabsComponent implements OnInit,OnDestroy,OnChanges {
  private jsf = inject(JsonSchemaFormService);
  private cdr = inject(ChangeDetectorRef);
  options: any;
  itemCount: number;
  selectedItem = 0;
  showAddTab = true;
  readonly layoutNode = input<any>(undefined);
  readonly layoutIndex = input<number[]>(undefined);
  readonly dataIndex = input<number[]>(undefined);
  dataChangesSubs:Subscription;
  ngOnInit() {
    this.options = this.layoutNode().options || {};
    if(this.options.selectedTab){
      this.selectedItem = this.options.selectedTab;
    }
    this.itemCount = this.layoutNode().items.length - 1;
    this.updateControl();
    //TODO review/test-introduced to fix dynamic titles not updating
    //when their conditional linked field is destroyed
    //-forces change detection!
    //-commented out, causing other issues
    this.dataChangesSubs=this.jsf.dataChanges.subscribe((val)=>{
        //this.cdr.detectChanges();
    })
  }

  ngOnChanges(changes: SimpleChanges): void {
    //check added to fix selected tab not jumping to add Tab
    //when tab is removed
    //console.log(`itemCount:${this.itemCount} lnnumItems:${this.layoutNode().items.length}`);
    if(this.itemCount == this.layoutNode().items?.length){
      this.selectedItem = this.selectedItem==this.layoutNode().items.length-1?
      Math.max(0,this.selectedItem-1):this.selectedItem;
    }
    this.updateControl();
    //this.itemCount = this.layoutNode().items.length - 1;
  }

  select(index) {
    const layoutNode = this.layoutNode();
    this.itemCount = this.layoutNode().items.length - 1;
    const lastItem = this.layoutNode().items[this.layoutNode().items.length - 1];
    if (layoutNode.items[index].type === '$ref' &&
      this.itemCount < (lastItem.options.maxItems || 1000)) {
      this.itemCount = layoutNode.items.length;
      this.jsf.addItem({
        layoutNode: signal(layoutNode.items[index]),
        layoutIndex: signal(this.layoutIndex().concat(index)),
        dataIndex: signal(this.dataIndex().concat(index))
      });
      this.updateControl();
    }
    this.selectedItem = index;
  }

  updateControl() {
    this.itemCount = this.layoutNode().items.length - 1;
    const lastItem = this.layoutNode().items[this.layoutNode().items.length - 1];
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
