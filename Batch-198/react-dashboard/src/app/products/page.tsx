"use client"

import { useEffect, useMemo, useState } from "react"
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table"
import { ChevronLeft, ChevronRight, Pencil, Plus, RotateCcw, Search, Trash2 } from "lucide-react"

import { toast } from "sonner"

import { RoleGuard } from "@/components/auth/RoleGuard"
import axiosClient from "@/lib/axiosClient"
import { getErrorMessage } from "@/lib/get-error-message"

import { ProductCreateDialog } from "./components/product-create-dialog"
import { ProductEditDialog } from "./components/product-edit-dialog"
import { useFilterOptions, useProductsQuery, type Product } from "./hooks/use-products-query"

import { BaseLayout } from "@/components/layouts/base-layout"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const ALL = "all" // Radix Select không cho SelectItem có value rỗng

/** Danh sách số trang rút gọn: 1 … 4 5 [6] 7 8 … 20 */
function getPageItems(page: number, totalPages: number): (number | "ellipsis")[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1])
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b)
  const items: (number | "ellipsis")[] = []
  sorted.forEach((p, index) => {
    if (index > 0 && p - sorted[index - 1] > 1) items.push("ellipsis")
    items.push(p)
  })
  return items
}

const ProductsPage = () => {
  const [sorting, setSorting] = useState<SortingState>([])
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [productToEdit, setProductToEdit] = useState<Product | null>(null)
  const [productToDelete, setProductToDelete] = useState<Product | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const {
    products,
    metadata,
    page,
    totalPages,
    filters,
    isLoading,
    error,
    goToPage,
    setFilters,
    resetFilters,
    refresh,
  } = useProductsQuery()
  const { categoryOptions, brandOptions, error: optionsError } = useFilterOptions()

  // Ô search giữ state cục bộ để gõ mượt, debounce rồi mới ghi lên URL
  const [searchInput, setSearchInput] = useState(filters.search)

  useEffect(() => {
    setSearchInput(filters.search)
  }, [filters.search])

  useEffect(() => {
    const value = searchInput.trim()
    if (value === filters.search) return
    const timer = setTimeout(() => setFilters({ search: value }, { replace: true }), 400)
    return () => clearTimeout(timer)
  }, [searchInput, filters.search, setFilters])

  const handleDelete = async () => {
    if (!productToDelete) return

    setIsDeleting(true)
    try {
      await axiosClient.delete(`/v1/products/${productToDelete._id}`)

      toast.success("Product deleted successfully")
      setProductToDelete(null)

      // Nếu xóa hết bản ghi của trang cuối thì lùi về trang trước, ngược lại làm tươi danh sách
      if (products.length === 1 && page > 1) {
        goToPage(page - 1)
      } else {
        refresh()
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete product"))
    } finally {
      setIsDeleting(false)
    }
  }

  const columns = useMemo<ColumnDef<Product>[]>(
    () => [
      {
        accessorKey: "thumbnail",
        header: "Thumbnail",
        cell: ({ row }) => <img src={row.original.thumbnail} alt={row.original.product_name} className="w-12 h-12 object-cover rounded" />,
      },
      {
        accessorKey: "product_name",
        header: "Product Name",
        cell: ({ row }) => <span className="font-medium">{row.original.product_name}</span>,
      },
      { 
        accessorKey: "category", 
        header: "Category",
        cell: ({ row }) => <span className="font-medium">{row.original.category.category_name}</span>,
     },
      {
        accessorKey: "price",
        header: "Price",
        cell: ({ row }) => `$${row.original.price.toFixed(2)}`,
      },
      { accessorKey: "stock", header: "Stock" },
     
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex items-center gap-2 pr-4">
          
            <RoleGuard allowedRoles={["admin", "staff"]}>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 cursor-pointer"
                onClick={() => setProductToEdit(row.original)}
              >
                <Pencil className="size-4" />
                <span className="sr-only">Edit product</span>
              </Button>
            </RoleGuard>
            <RoleGuard allowedRoles={["admin"]}>
              <Button onClick={() => setProductToDelete(row.original)} variant="ghost" size="icon" className="h-8 w-8 cursor-pointer">
                <Trash2 className="size-4" />
                <span className="sr-only">Delete product</span>
              </Button>
            </RoleGuard>
          </div>
        ),
      },
    ],
    [],
  )

  const table = useReactTable({
    data: products,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  return (
    <BaseLayout title="Products" description="Manage your products and their properties">
      <div className="@container/main px-4 pb-6 lg:px-6">
        <div className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Tìm sản phẩm..."
                className="pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={filters.category || ALL} onValueChange={(value) => setFilters({ category: value === ALL ? "" : value })}>
                <SelectTrigger className="w-45">
                  <SelectValue placeholder="Tất cả danh mục" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Tất cả danh mục</SelectItem>
                  {categoryOptions.map((category) => (
                    <SelectItem key={category._id} value={category._id}>{category.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filters.brand || ALL} onValueChange={(value) => setFilters({ brand: value === ALL ? "" : value })}>
                <SelectTrigger className="w-45">
                  <SelectValue placeholder="Tất cả thương hiệu" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>Tất cả thương hiệu</SelectItem>
                  {brandOptions.map((brand) => (
                    <SelectItem key={brand._id} value={brand._id}>{brand.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={resetFilters}>
                <RotateCcw className="size-4" />
                Reset
              </Button>
              <RoleGuard allowedRoles={["admin", "staff"]}>
                <Button onClick={() => setIsCreateOpen(true)}>
                  <Plus className="size-4" />
                  Add product
                </Button>
              </RoleGuard>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border bg-card">
            {(error ?? optionsError) && <p className="p-4 text-sm text-destructive">{error ?? optionsError}</p>}
            {isLoading && <p className="p-4 text-sm text-muted-foreground">Loading products...</p>}
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="bg-muted/40 hover:bg-muted/40">
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                      No products found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div id="pagination" className="flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing {products.length} of {metadata?.totalRecords ?? 0} products
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => goToPage(page - 1)} disabled={isLoading || page <= 1} aria-label="Previous page">
                <ChevronLeft className="size-4" />
              </Button>
              {getPageItems(page, totalPages).map((item, index) =>
                item === "ellipsis" ? (
                  <span key={`ellipsis-${index}`} className="px-1">…</span>
                ) : (
                  <Button
                    key={item}
                    variant={item === page ? "default" : "outline"}
                    size="icon"
                    onClick={() => goToPage(item)}
                    disabled={isLoading}
                    aria-label={`Go to page ${item}`}
                    aria-current={item === page ? "page" : undefined}
                  >
                    {item}
                  </Button>
                ),
              )}
              <Button variant="outline" size="icon" onClick={() => goToPage(page + 1)} disabled={isLoading || page >= totalPages} aria-label="Next page">
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <ProductCreateDialog
        open={isCreateOpen}
        onOpenChange={setIsCreateOpen}
        categoryOptions={categoryOptions}
        brandOptions={brandOptions}
        onCreated={() => {
          if (page === 1) refresh()
          else goToPage(1)
        }}
      />

      <ProductEditDialog
        product={productToEdit}
        onOpenChange={(open) => {
          if (!open) setProductToEdit(null)
        }}
        categoryOptions={categoryOptions}
        brandOptions={brandOptions}
        onUpdated={refresh}
      />

      <AlertDialog
        open={!!productToDelete}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setProductToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa sản phẩm?</AlertDialogTitle>
            <AlertDialogDescription>
              Sản phẩm "{productToDelete?.product_name}" sẽ bị xóa vĩnh viễn. Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault()
                handleDelete()
              }}
            >
              {isDeleting ? "Đang xóa..." : "Xóa"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </BaseLayout>
  )
}

export default ProductsPage