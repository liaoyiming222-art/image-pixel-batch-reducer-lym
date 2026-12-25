import {cleanup,fireEvent,render,screen} from '@testing-library/react'
import {afterEach,expect,it} from 'vitest'
import {Trend} from './AnalyticsAdmin'
afterEach(cleanup)
it('柱状图区分零与缺失，键盘查看数值，切换指标与月份使用真实汇总',()=>{
 const view=render(<Trend series={[{day:'2026-10-01',pageviews:3,inspected:8,processed:0},{day:'2026-10-02',pageviews:4,inspected:0,processed:0},{day:'2026-10-03',pageviews:2,inspected:null,processed:0}]}/> )
 expect(view.container.querySelectorAll('.usage-column')).toHaveLength(1)
 fireEvent.focus(screen.getByLabelText('2026-10-02：0'));expect(screen.getByRole('status').textContent).toContain('0')
 fireEvent.focus(screen.getByLabelText('2026-10-03：未采集'));expect(screen.getByRole('status').textContent).toContain('未采集')
 fireEvent.change(screen.getByLabelText('趋势指标'),{target:{value:'pageviews'}})
 expect(view.container.querySelectorAll('.usage-column')).toHaveLength(3)
 fireEvent.click(screen.getByRole('button',{name:'按月'}))
 expect(view.container.querySelectorAll('.usage-column')).toHaveLength(1)
 fireEvent.focus(screen.getByLabelText('2026-10：9'));expect(screen.getByRole('status').textContent).toContain('9')
})
