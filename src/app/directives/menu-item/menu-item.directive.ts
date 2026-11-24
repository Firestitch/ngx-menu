import { ChangeDetectorRef, ContentChild, ContentChildren, Directive, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, TemplateRef, inject } from '@angular/core';

import { Observable, Subject } from 'rxjs';

import { FsGroupMenuItemTemplateDirective } from '../group-menu-item-template';

type stringFn = () => string;


@Directive()
export class MenuItemDirective implements OnChanges, OnDestroy {
  cd = inject(ChangeDetectorRef);
  templateRef = inject<TemplateRef<any>>(TemplateRef, { optional: true });
  parent = inject(MenuItemDirective, { skipSelf: true, optional: true });


  @Input('fsClass') public ngClass = [];
  @Input('class') public cssClass = '';
  @Input('id') public cssId = '';
  @Input('tooltip') public set setTooltip(tooltip: stringFn | string) { 
    this._tooltip = tooltip;
  }

  // Shown instead of the tooltip, and only while the item is disabled
  @Input('disabledTooltip') public set setDisabledTooltip(tooltip: stringFn | string) {
    this._disabledTooltip = tooltip;
  }

  @Input() public label;
  @Input() public hidden = false;
  @Input() public show: () => boolean;
  @Input() public dismissAfterClick = true;
  @Input() public link: any[] | string;
  @Input() public target: string = null;
  @Input() public disabled = false;  
  @Input() public queryParams: { [k: string]: any } = {};

  @Output('click') public click$ = new EventEmitter();

  @ContentChildren(MenuItemDirective)
  public set itemsElements(value) {
    this.childrenItems = value.toArray()
      .filter((child) => child !== this);

    this._isGroup = !!this.childrenItems;
    this.checkChildrenVisibility();

    this._itemChange$.next(null);
  }

  public childrenItems: MenuItemDirective[];
  public isDivider = false;
  public isFile = false;

  private _itemChange$ = new Subject();  

  @ContentChild(FsGroupMenuItemTemplateDirective, { read: TemplateRef })
  private _groupItemTemplateRef;

  private _isGroup = false;
  private _tooltip: stringFn | string;
  private _tooltipValue: string;
  private _disabledTooltip: stringFn | string;
  private _disabledTooltipValue: string;

  public get isGroup() {
    return this._isGroup;
  }

  public get itemChange$(): Observable<any> {
    return this._itemChange$.asObservable();  
  }

  public get visible() {
    return !this.hidden;
  }

  public get tooltip(): string {
    if (this.disabled && this._disabledTooltipValue) {
      return this._disabledTooltipValue;
    }

    return this._tooltipValue;
  }

  public generateTooltip(): void {
    this._tooltipValue = this._resolveTooltip(this._tooltip);
    this._disabledTooltipValue = this._resolveTooltip(this._disabledTooltip);
  }

  public get groupItemTemplateRef(): TemplateRef<FsGroupMenuItemTemplateDirective> {
    return this._groupItemTemplateRef;
  }

  public ngOnChanges(changes: SimpleChanges) {
    if (!this.isGroup && this.parent && changes.hidden && !changes.hidden.firstChange) {
      this.parent.checkChildrenVisibility();
    }

    this._itemChange$.next(null);
  }

  public checkChildrenVisibility() {
    if (this.childrenItems && !this.hidden) {
      this.hidden = this.childrenItems
        .every((item) => item.hidden);
    }
  }

  public ngOnDestroy() {
    this._itemChange$.complete();
  }

  public click(event) {
    if (this.disabled) {
      return;
    }

    this.click$.next(event);
  }

  private _resolveTooltip(tooltip: stringFn | string): string {
    if (typeof tooltip === 'function') {
      return tooltip();
    }

    if (typeof tooltip === 'string') {
      return tooltip;
    }

    return null;
  }
}
