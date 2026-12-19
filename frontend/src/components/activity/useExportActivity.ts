import { useMutation } from '@tanstack/react-query'
import { uniqBy } from 'lodash-es'
import { activityLogsIndex } from '@/api/generated'
import type {
  ActivityLogResource,
  ActivityLogsIndexParams,
} from '@/api/generated/schemas'
import { buildActivityCsv } from '@/lib/activityCsv'
import { downloadFile } from '@/lib/downloadFile'

// Largest page the API gives.
const PER_PAGE = 500

async function fetchFrom(
  page: number,
  params: ActivityLogsIndexParams,
): Promise<ActivityLogResource[]> {
  const { data, meta } = await activityLogsIndex({
    ...params,
    page,
    per_page: PER_PAGE,
  })

  return page < meta.last_page
    ? [...data, ...(await fetchFrom(page + 1, params))]
    : data
}

/** Downloads every line that matches the filters, not only the page shown. */
export function useExportActivity() {
  return useMutation({
    mutationFn: async (params: ActivityLogsIndexParams) => {
      // A new line during the export moves the others: one can come twice.
      const logs = uniqBy(await fetchFrom(1, params), 'id')
      const day = new Intl.DateTimeFormat('en-CA').format(new Date())

      downloadFile(
        `journal-${day}.csv`,
        'text/csv;charset=utf-8',
        buildActivityCsv(logs),
      )
    },
  })
}
