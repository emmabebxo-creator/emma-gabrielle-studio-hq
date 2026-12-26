export type Quadrant = "do_now" | "schedule" | "delegate" | "let_go";
export type Priority = "high" | "medium" | "low";
export type TaskList = "today" | "waiting" | "priority" | "brain" | "venture";
export type ClientStatus = "Paid" | "Confirmed" | "Awaiting Reply" | "Invoice Due";
export type ContentStage = "Idea" | "Scripting" | "Filming" | "Editing" | "Scheduled";
export type GoalArea = "Studio" | "Culinary" | "Creative" | "Wealth" | "Wellness";
export type VentureStatus = "Active" | "Growing" | "Building" | "Paused";
export type MoneyKind = "in" | "out";
export type PaymentMethod = "Direct Deposit" | "Venmo" | "Zelle" | "Stripe";
export type LeakStatus = "open" | "resolved" | "snoozed";
export type MomentumStatus = "open" | "in_motion" | "saved" | "dismissed";
export type SignalKind = "Wins" | "Updates" | "Leaks" | "Bot Handoffs";
export type SignalStatus = "Open" | "Approved" | "Resolved";
export type ContentChannel =
  | "YouTube"
  | "Substack"
  | "Instagram"
  | "Books & Little Nature Chefs";

export interface Task {
  id: string;
  title: string;
  done: boolean;
  quadrant: Quadrant;
  priority: Priority;
  list: TaskList;
  dueDate?: string;
  notes?: string;
  ventureId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BrainDumpItem {
  id: string;
  text: string;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  start: string;
  end: string;
  location?: string;
  notes?: string;
  clientId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VentureTask {
  id: string;
  title: string;
  done: boolean;
}

export interface Venture {
  id: string;
  name: string;
  status: VentureStatus;
  summary: string;
  focus: string;
  progress: number;
  tasks: VentureTask[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Client {
  id: string;
  name: string;
  status: ClientStatus;
  service: string;
  dateLabel: string;
  date?: string;
  time?: string;
  location?: string;
  amount?: number;
  dietary?: string;
  notes: string;
  links: { label: string; href: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface ContentItem {
  id: string;
  title: string;
  stage: ContentStage;
  platform: string;
  channel: ContentChannel;
  pillar: string;
  notes: string;
  scheduledFor?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Milestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  area: GoalArea;
  horizon: string;
  progress: number;
  milestones: Milestone[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SprintOutcome {
  id: string;
  title: string;
  done: boolean;
}

export interface MonthlyFocus {
  month: string;
  theme: string;
  focus: string;
  notes: string;
}

export interface Sprint {
  id: string;
  name: string;
  theme: string;
  window: string;
  progress: number;
  outcomes: SprintOutcome[];
  goalIds: string[];
  months: MonthlyFocus[];
}

export interface MoneyEntry {
  id: string;
  kind: MoneyKind;
  amount: number;
  source: string;
  paymentMethod: PaymentMethod;
  category: string;
  date: string;
  note: string;
  createdAt: string;
}

export interface BudgetLine {
  id: string;
  category: string;
  budget: number;
  spent: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  current: number;
  target: number;
}

export type MoneyAccountKind = "checking" | "savings" | "credit" | "cash" | "other";

export interface MoneyAccount {
  id: string;
  name: string;
  kind: MoneyAccountKind | string;
  institution?: string;
  balance: number;
  available?: number;
  currency?: string;
  lastFour?: string;
  lastSyncedAt?: string;
}

export interface MoneyState {
  taxRate: number;
  entries: MoneyEntry[];
  budgets: BudgetLine[];
  savings: SavingsGoal[];
  accounts: MoneyAccount[];
  balances?: MoneyAccount[];
}

export interface Signal {
  id: string;
  from: string;
  title: string;
  body: string;
  kind: SignalKind;
  nextAction: string;
  status: SignalStatus;
  createdAt: string;
  read: boolean;
}

export interface Leak {
  id: string;
  title: string;
  detail: string;
  status: LeakStatus;
  snoozedUntil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MomentumMove {
  id: string;
  title: string;
  detail: string;
  status: MomentumStatus;
}

export interface TrafficSnapshot {
  label: string;
  value: string;
  detail: string;
}

export interface Partnership {
  id: string;
  name: string;
  status: string;
  notes: string;
}

export interface LabItem {
  id: string;
  title: string;
  status: string;
  notes: string;
  costing: string;
}

export interface CreativeProject {
  id: string;
  title: string;
  channel: ContentChannel | "Creative Studio";
  status: string;
  notes: string;
}

export interface LifeState {
  personalCalendar: string;
  rheaCare: string;
  household: string;
  adventureDesk: string;
}

export interface DecisionLogItem {
  id: string;
  date: string;
  decision: string;
  owner: string;
}

export interface HorizonCard {
  label: string;
  value: string;
  detail: string;
}

export interface TodayState {
  intention: string;
  topThree: string[];
  weekTopThree: string[];
}

export interface VisionState {
  wordOfYear: string;
  vision2027: string;
  whoImBecoming: string;
}

export interface StudioMeta {
  schemaVersion: number;
  lastSyncedAt: string;
  quote: string;
  studioName: string;
  founder: string;
}

export interface StudioState {
  meta: StudioMeta;
  today: TodayState;
  vision: VisionState;
  horizons: HorizonCard[];
  tasks: Task[];
  brainDump: BrainDumpItem[];
  events: CalendarEvent[];
  ventures: Venture[];
  clients: Client[];
  content: ContentItem[];
  goals: Goal[];
  sprint: Sprint;
  money: MoneyState;
  signals: Signal[];
  leaks: Leak[];
  momentum: MomentumMove[];
  traffic: TrafficSnapshot[];
  partnerships: Partnership[];
  lab: LabItem[];
  creativeProjects: CreativeProject[];
  life: LifeState;
  decisions: DecisionLogItem[];
}

export type StatePatch = Partial<{
  meta: Partial<StudioMeta>;
  today: Partial<TodayState>;
  vision: Partial<VisionState>;
  horizons: HorizonCard[];
  tasks: Task[];
  brainDump: BrainDumpItem[];
  events: CalendarEvent[];
  ventures: Venture[];
  clients: Client[];
  content: ContentItem[];
  goals: Goal[];
  sprint: Sprint;
  money: MoneyState;
  signals: Signal[];
  leaks: Leak[];
  momentum: MomentumMove[];
  traffic: TrafficSnapshot[];
  partnerships: Partnership[];
  lab: LabItem[];
  creativeProjects: CreativeProject[];
  life: LifeState;
  decisions: DecisionLogItem[];
}>;

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: string;
}

export interface BotChatSettings {
  webhookUrl: string;
  hasApiKey: boolean;
}

export interface BotChatThread {
  botId: string;
  messages: ChatMessage[];
  settings: BotChatSettings;
}
