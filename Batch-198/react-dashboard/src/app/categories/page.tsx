"use client"

import { useCallback, useEffect, useState } from "react"
import { isCancel } from "axios"
import { Pencil, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"

import { RoleGuard } from "@/components/auth/RoleGuard"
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import axiosClient from "@/lib/axiosClient"
import { getErrorMessage } from "@/lib/get-error-message"

import { CategoryFormDialog, type Category } from "./components/category-form-dialog"

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null)
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), [])

  // READ: GET /v1/categories
  useEffect(() => {
    const controller = new AbortController()

    const fetchCategories = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await axiosClient.get("/v1/categories", { signal: controller.signal })
        setCategories(response.data.data)
      } catch (error) {
        if (isCancel(error)) return
        setError(getErrorMessage(error, "Unable to load categories"))
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    fetchCategories()

    return () => controller.abort()
  }, [refreshKey])

  const openCreate = () => {
    setCategoryToEdit(null)
    setIsFormOpen(true)
  }

  const openEdit = (category: Category) => {
    setCategoryToEdit(category)
    setIsFormOpen(true)
  }

  // DELETE: DELETE /v1/categories/:id
  const handleDelete = async () => {
    if (!categoryToDelete) return

    setIsDeleting(true)
    try {
      await axiosClient.delete(`/v1/categories/${categoryToDelete._id}`)
      toast.success("Category deleted successfully")
      setCategoryToDelete(null)
      refresh()
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to delete category"))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <BaseLayout title="Categories" description="Manage your categories and their properties">
      <div className="@container/main px-4 pb-6 lg:px-6">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{categories.length} categories</span>
            <RoleGuard allowedRoles={["admin", "staff"]}>
              <Button onClick={openCreate}>
                <Plus className="size-4" />
                Add category
              </Button>
            </RoleGuard>
          </div>

          <div className="overflow-hidden rounded-lg border bg-card">
            {error && <p className="p-4 text-sm text-destructive">{error}</p>}
            {isLoading && <p className="p-4 text-sm text-muted-foreground">Loading categories...</p>}
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead>Name</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="w-24" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.length ? (
                  categories.map((category) => (
                    <TableRow key={category._id}>
                      <TableCell className="font-medium">{category.category_name}</TableCell>
                      <TableCell className="text-muted-foreground">{category.slug}</TableCell>
                      <TableCell className="max-w-md truncate text-muted-foreground">{category.description}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <RoleGuard allowedRoles={["admin", "staff"]}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 cursor-pointer" onClick={() => openEdit(category)}>
                              <Pencil className="size-4" />
                              <span className="sr-only">Edit category</span>
                            </Button>
                          </RoleGuard>
                          <RoleGuard allowedRoles={["admin"]}>
                            <Button variant="ghost" size="icon" className="h-8 w-8 cursor-pointer" onClick={() => setCategoryToDelete(category)}>
                              <Trash2 className="size-4" />
                              <span className="sr-only">Delete category</span>
                            </Button>
                          </RoleGuard>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                      {isLoading ? "" : "No categories found."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <CategoryFormDialog
        open={isFormOpen}
        category={categoryToEdit}
        onOpenChange={setIsFormOpen}
        onSaved={refresh}
      />

      <AlertDialog
        open={!!categoryToDelete}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setCategoryToDelete(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xóa danh mục?</AlertDialogTitle>
            <AlertDialogDescription>
              Danh mục "{categoryToDelete?.category_name}" sẽ bị xóa vĩnh viễn. Hành động này không thể hoàn tác.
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
