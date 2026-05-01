// ── Components ────────────────────────────────────────────────────────────────

export { AreaButton } from './components/AreaButton';
export type { AreaButtonProps, AreaButtonSize, AreaButtonLayout, AreaButtonAlign } from './components/AreaButton';

export { Eyebrow } from './components/Eyebrow';
export type { EyebrowProps } from './components/Eyebrow';

// ── Teambridge AI ─────────────────────────────────────────────────────────────
export { AILoader } from './components/ai';
export type { AILoaderProps, AILoaderSize, AILoaderVariant, AILoaderState } from './components/ai';

export { AICoreButton } from './components/ai';
export type { AICoreButtonProps, AICoreButtonSize } from './components/ai';

export { AIAvatar } from './components/ai';
export type { AIAvatarProps, AIAvatarSize } from './components/ai';

export { AIComposer, AIComposerInput } from './components/ai';
export type { AIComposerProps, AIComposerInputProps } from './components/ai';

export {
  AIThread,
  AIAssistantMessage,
  AIUserMessage,
  AIInboundMessage,
  AIOutboundMessage,
  AILabel,
  AITimestamp,
} from './components/ai';
export type {
  AIThreadProps,
  AIThreadDensity,
  AIThreadPadding,
  AIAssistantMessageProps,
  AIUserMessageProps,
  AIInboundMessageProps,
  AIOutboundMessageProps,
  AILabelProps,
  AILabelAlign,
  AITimestampProps,
  AITimestampAlign,
} from './components/ai';

export { AIActivityTrail, AIActivityStep } from './components/ai';
export type {
  AIActivityTrailProps,
  AIActivityTrailState,
  AIActivityStepProps,
  AIActivityStepType,
  AIActivityStepStatus,
} from './components/ai';

export { AIMessageActions } from './components/ai';
export type {
  AIMessageActionsProps,
  AIMessageActionsVisibility,
  AIMessageActionsAlign,
} from './components/ai';

export { DataCard } from './components/DataCard';
export type { DataCardProps, DataCardColor } from './components/DataCard';

export { ValueChangeLabel } from './components/ValueChangeLabel';
export type { ValueChangeLabelProps, ValueChangeTrend, ValueChangeSeverity } from './components/ValueChangeLabel';

export { Divider } from './components/Divider';
export type { DividerProps, DividerThickness, DividerOrientation, DividerVariant } from './components/Divider';

export { Dialog, DialogHeader, DialogContent, DialogFooter } from './components/Dialog';
export type {
  DialogProps,
  DialogSize,
  DialogHeaderProps,
  DialogContentProps,
  DialogFooterProps,
} from './components/Dialog';

export { Alert } from './components/Alert';

export { ToastProvider, useToast } from './components/Toast';
export type { ToastOptions, ToastFn } from './components/Toast';
export type { AlertProps, AlertStatus, AlertVariant, AlertSize } from './components/Alert';

export { Badge } from './components/Badge';
export type { BadgeProps, BadgeVariant } from './components/Badge';

export { Breadcrumb } from './components/Breadcrumb';
export type { BreadcrumbProps, BreadcrumbItem, BreadcrumbSeparator } from './components/Breadcrumb';

export { Accordion, AccordionItem } from './components/Accordion';
export type {
  AccordionProps,
  AccordionItemProps,
  AccordionType,
  AccordionSize,
} from './components/Accordion';

export { Button } from './components/Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './components/Button';

export { DropdownMenu } from './components/DropdownMenu';
export type {
  DropdownMenuProps,
  DropdownMenuGroup,
  DropdownMenuOption,
  DropdownMenuPlacement,
} from './components/DropdownMenu';

export { FileUploader } from './components/FileUploader';
export type {
  FileUploaderProps,
  FileUploaderVariant,
  FileUploaderState,
  FileUploaderFieldVariant,
  FileInfo,
} from './components/FileUploader';

export {
  TextField,
  TextArea,
  SelectField,
  PasswordField,
  SearchField,
  EmailField,
  NumberField,
} from './components/Input';
export type {
  TextFieldProps,
  TextFieldType,
  TextAreaProps,
  SelectFieldProps,
  PasswordFieldProps,
  SearchFieldProps,
  EmailFieldProps,
  NumberFieldProps,
  FieldVariant,
  FieldSize,
  FieldLayout,
} from './components/Input';

export { ListItem } from './components/ListItem';
export type {
  ListItemProps,
  ListItemSize,
  ListItemTrailingAction,
  ListItemStatusVariant,
} from './components/ListItem';

export { Pagination } from './components/Pagination';
export type { PaginationProps, PaginationSize } from './components/Pagination';

export { SegmentedControl } from './components/SegmentedControl';
export type {
  SegmentedControlProps,
  SegmentedControlItemProps,
  SegmentedControlSize,
} from './components/SegmentedControl';

export { StatusTag } from './components/StatusTag';
export type { StatusTagProps, StatusTagStatus, StatusTagSize } from './components/StatusTag';

export { Tabs } from './components/Tabs';
export type { TabsProps, TabsTabProps, TabsVariant, TabsSize } from './components/Tabs';

export { Tag } from './components/Tag';
export type { TagProps, TagVariant, TagColor, TagSize } from './components/Tag';

export { Tooltip } from './components/Tooltip';
export type { TooltipProps, TooltipPlacement } from './components/Tooltip';

export { ToggleButton } from './components/ToggleButton';
export type { ToggleButtonProps } from './components/ToggleButton';

export { Switch } from './components/Switch';
export type { SwitchProps, SwitchSize } from './components/Switch';

export { Checkbox } from './components/Checkbox';
export type { CheckboxProps, CheckboxSize } from './components/Checkbox';

export { Radio } from './components/Radio';
export type { RadioProps, RadioSize } from './components/Radio';

export { RadioGroup } from './components/RadioGroup';
export type { RadioGroupProps, RadioGroupOption } from './components/RadioGroup';

export { CheckboxGroup } from './components/CheckboxGroup';
export type { CheckboxGroupProps, CheckboxGroupOption } from './components/CheckboxGroup';

export { MultiSelectField } from './components/Input';
export type { MultiSelectFieldProps, MultiSelectOption } from './components/Input';

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, CellText } from './components/Table';
export type { TableProps, TableSize, TableHeadProps, TableSortDirection, TableCellAlign, TableRowProps, TableCellProps, CellTextProps } from './components/Table';

// ── Composer ─────────────────────────────────────────────────────────────────

export {
  ComposerActions,
  ComposerSendButton,
  ComposerAttachment,
  ComposerVoiceButton,
} from './components/ComposerActions';
export type {
  ComposerActionsProps,
  ComposerSendButtonProps,
  ComposerAttachmentProps,
  ComposerVoiceButtonProps,
  ComposerActionsSize,
  ComposerSendState,
  ComposerAttachmentState,
  ComposerVoiceState,
} from './components/ComposerActions';

// ── Charts ───────────────────────────────────────────────────────────────────

export { ChartCard } from './components/Charts';
export type { ChartCardProps } from './components/Charts';
export { ChartLegend } from './components/Charts';
export type { ChartLegendProps, ChartLegendItem, ChartLegendVariant } from './components/Charts';
export { BarChart } from './components/Charts';
export type { BarChartProps, BarChartSeries, BarChartVariant } from './components/Charts';
export { LineChart } from './components/Charts';
export type { LineChartProps, LineChartSeries } from './components/Charts';
export { DonutChart } from './components/Charts';
export type { DonutChartProps, DonutChartSegment, DonutLegendVariant } from './components/Charts';
export { HeatMap } from './components/Charts';
export type { HeatMapProps, HeatMapCell } from './components/Charts';
export { ActivityHeatMap } from './components/Charts';
export type {
  ActivityHeatMapProps,
  ActivityHeatMapDay,
  ActivityHeatMapLevel,
} from './components/Charts';
export { RatioBar } from './components/Charts';
export type { RatioBarProps, RatioBarSegment } from './components/Charts';
export { StripedBar } from './components/Charts';
export type { StripedBarProps } from './components/Charts';

// ── Icons ─────────────────────────────────────────────────────────────────────

export * from './components/icons';

// ── Tokens ───────────────────────────────────────────────────────────────────

export * from './tokens';
