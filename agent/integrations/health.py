import subprocess
import time


def get_steps_today() -> int | None:
    """Pull today's step count from Apple Health via osascript + HealthKit JS bridge."""
    script = """
const hk = $.HKHealthStore.alloc.init
const type = $.HKObjectType.quantityTypeForIdentifier($.HKQuantityTypeIdentifierStepCount)
const calendar = $.NSCalendar.currentCalendar
const now = $.NSDate.date
const start = calendar.startOfDayForDate(now)
const pred = $.HKQuery.predicateForSamplesWithStartDateEndDateOptions(start, now, 0)
let result = -1
const sem = $.dispatch_semaphore_create(0)
const q = $.HKStatisticsQuery.alloc.initWithQuantityTypeQuantityToSummarizePredicateOptions(
    type, pred, 1  // HKStatisticsOptionCumulativeSum
)
q.initialResultsHandler = (query, stats, err) => {
    if (stats) {
        const unit = $.HKUnit.unitFromString("count")
        result = stats.sumQuantityDoubleValueForUnit ? stats.sumQuantityDoubleValueForUnit(unit) : -1
    }
    $.dispatch_semaphore_signal(sem)
}
hk.executeQuery(q)
$.dispatch_semaphore_wait(sem, $.dispatch_time(0, 5000000000))
result
"""
    # Simpler approach: use `shortcuts run` or read from Health export if available
    # Fall back to a lightweight osascript that calls the Shortcuts "Get Steps" action
    try:
        result = subprocess.run(
            ["shortcuts", "run", "Get Steps Today", "--output-path", "/dev/stdout"],
            capture_output=True, text=True, timeout=5
        )
        text = result.stdout.strip()
        if text.isdigit():
            return int(text)
    except Exception:
        pass

    # Second fallback: query via osascript JavaScript bridge (macOS 10.15+)
    js = """
ObjC.import('HealthKit')
var store = $.HKHealthStore.alloc.init
var type = $.HKObjectType.quantityTypeForIdentifier('HKQuantityTypeIdentifierStepCount')
var cal = $.NSCalendar.currentCalendar
var now = $.NSDate.date
var start = cal.startOfDayForDate(now)
var pred = $.HKQuery.predicateForSamplesWithStartDateEndDateOptions(start, now, 0)
var sem = $.dispatch_semaphore_create(0)
var steps = -1
var q = $.HKStatisticsQuery.alloc.initWithQuantityTypeQuantityToSummarizePredicateOptions(type, pred, 1)
q.initialResultsHandler = function(_, stats, _err) {
  if (stats && stats.sumQuantity) {
    var unit = $.HKUnit.unitFromString('count')
    steps = Math.round(stats.sumQuantity.doubleValueForUnit(unit))
  }
  $.dispatch_semaphore_signal(sem)
}
store.executeQuery(q)
$.dispatch_semaphore_wait(sem, $.dispatch_time(0, 5 * 1e9))
steps
"""
    try:
        r = subprocess.run(["osascript", "-l", "JavaScript", "-e", js],
                           capture_output=True, text=True, timeout=8)
        v = r.stdout.strip()
        if v.lstrip('-').isdigit():
            val = int(v)
            return val if val >= 0 else None
    except Exception:
        pass
    return None


def get_health_data() -> dict:
    return {
        "steps": get_steps_today(),
        "ts": int(time.time()),
    }
