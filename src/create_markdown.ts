const argv = require('minimist')(process.argv.slice(2))
import * as fs from 'fs'
import { get_relevant_info_from_arcade } from './get_relevant_info_from_arcade'

const main = async () => {
  const { file, md_path }: { file: string, md_path: string | undefined } = argv
  // get the flow file
  const info = await get_relevant_info_from_arcade(file)
  // do something with it
  let markdown_content = ''
  // write to a markdown file with markdown_content
  fs.writeFileSync(md_path ?? 'output.md', markdown_content)

  // finish
  console.log('done')
}

main().catch(err => {
  console.error(err)
  process.exit(1)
}).then(() => {
  process.exit(0)
})