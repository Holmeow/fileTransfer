import { test, expect } from './fixtures'

test('home page loads', async ({ page }) => {
  await page.goto('http://localhost:3000/')
  await expect(
    page.getByText('在浏览器中直接点对点传输文件，无需安装，不经服务器。'),
  ).toBeVisible()
})
