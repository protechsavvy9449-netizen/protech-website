# Icon rename map

Old name in `App.jsx` → new export from `@/components/ui/icons`.

Keep this file until every call site has been rewritten (Steps 4–6), then delete it.

| Old | New |
| --- | --- |
| `Ic` | `Icon` |
| `IcMail` | `MailIcon` |
| `IcPhone` | `PhoneIcon` |
| `IcGlobe` | `GlobeIcon` |
| `IcPin`, `IcPinSmall` | `PinIcon` |
| `IcClock`, `IcClockSmall` | `ClockIcon` |
| `IcCalendar` | `CalendarIcon` |
| `IcChevD` | `ChevronDownIcon` |
| `IcChevR`, `FcChevR` | `ChevronRightIcon` |
| `FcChevL` | `ChevronLeftIcon` |
| `IcArrow` | `ArrowRightIcon` |
| `IcX` | `CloseIcon` |
| `IcCheck` | `CheckIcon` |
| `IcCloud` | `CloudIcon` |
| `IcClip` | `ClipboardIcon` |
| `IcAward` | `AwardIcon` |
| `IcTarget` | `TargetIcon` |
| `IcLock` | `LockIcon` |
| `IcTrend` | `TrendIcon` |
| `IcFlask` | `FlaskIcon` |
| `IcMon` | `MonitorIcon` |
| `IcZap` | `ZapIcon` |
| `IcEdit` | `EditIcon` |
| `IcHeart` | `HeartIcon` |
| `IcPlay` | `PlayIcon` |
| `IcSteps` | `StepsIcon` |
| `IcBriefcase` | `BriefcaseIcon` |
| `IcGift` | `GiftIcon` |
| `IcLeaf` | `LeafIcon` |
| `IcBox` | `BoxIcon` |
| `IcSpark` | `SparkIcon` |
| `IcTag` | `TagIcon` |
| `IcSearch` | `SearchIcon` |
| `IcCart` | `CartIcon` |
| `IcTruck` | `TruckIcon` |
| `IcImageSlot` | `ImageSlotIcon` |
| `IcOnboard` | `OnboardIcon` |
| `IcLateral` | `LateralIcon` |
| `IcAssess` | `AssessIcon` |
| `IcCloudLab` | `CloudLabIcon` |
| `IcHTD` | `HireTrainDeployIcon` |
| `IcInsta` | `InstagramIcon` |
| `IcFb` | `FacebookIcon` |
| `IcTw` | `TwitterIcon` |
| `IcLi` | `LinkedInIcon` |
| `IcYt` | `YouTubeIcon` |
| `IcPinSm` | `PinterestIcon` |

## Prop change

Old icons took `s` for size. New icons take `size`.

```jsx
<IcArrow s={15} />                 // before
<ArrowRightIcon size={15} />       // after
```

The old `Ic` component's unused `extra` prop has been dropped.

## Import style

```jsx
import { ArrowRightIcon, MailIcon, PhoneIcon } from "@/components/ui/icons";
```
