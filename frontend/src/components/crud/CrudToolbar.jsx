import SearchBar from '../../components/SearchBar'
import { Plus } from 'lucide-react'

export default function CrudToolbar({
  title,
  search,
  setSearch,
  searchPlaceholder,
  addLabel,
  onCreate,
  extraActions,
  canCreate,
}) {

  return (

    <div className="page-header">

      <h2>{title}</h2>

      <div className="gap-8">

        {extraActions}

        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder={searchPlaceholder}
        />

        {canCreate && (

          <button
            className="btn btn-primary"
            onClick={onCreate}
          >
            <Plus size={15} />

            {addLabel}
          </button>

        )}

      </div>

    </div>

  )
}