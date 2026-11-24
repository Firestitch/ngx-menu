import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { FsMenuTriggerDirective } from '../../../../src/app/directives/menu-trigger/fs-menu-trigger.directive';
import { FsMenuComponent } from '../../../../src/app/components/fs-menu/fs-menu.component';
import { FsMenuItemDirective } from '../../../../src/app/directives/menu-item/fs-menu-item.directive';
import { FsGroupMenuItemTemplateDirective } from '../../../../src/app/directives/group-menu-item-template/fs-group-menu-item-template.directive';


@Component({
    selector: 'groups',
    templateUrl: './groups-menu.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    standalone: true,
    imports: [
        FsMenuTriggerDirective,
        FsMenuComponent,
        FsMenuItemDirective,
        FsGroupMenuItemTemplateDirective,
    ],
})
export class GroupsMenuComponent implements OnInit {

  public toggledDisabled = false;

  private _cdRef = inject(ChangeDetectorRef);
  private _destroyRef = inject(DestroyRef);

  // Flips while the menu is open, to show the tooltip follows the disabled state
  public ngOnInit(): void {
    const interval = setInterval(() => {
      this.toggledDisabled = !this.toggledDisabled;
      this._cdRef.markForCheck();
    }, 2000);

    this._destroyRef.onDestroy(() => clearInterval(interval));
  }

  public clicked(): void {
    console.log('Item has been clicked');
  }

  public disabledTooltip = (): string => {
    return 'The item is disabled';
  };
}
