"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import axiosClient from "@/lib/axiosClient"
import { getErrorMessage } from "@/lib/get-error-message"
import { toSlug } from "@/app/products/components/product-form"

export type Category = {
  _id: string
  category_name: string
  description: string
  slug: string
  createdAt?: string
  updatedAt?: string
}

// Khớp với categorySchema ở BE: category_name/slug <= 50, description <= 500, cả 3 đều bắt buộc
const categorySchema = z.object({
  category_name: z.string().trim().min(1, "Tên danh mục là bắt buộc").max(50, "Tối đa 50 ký tự"),
  slug: z.string().trim().min(1, "Slug là bắt buộc").max(50, "Tối đa 50 ký tự"),
  description: z.string().trim().min(1, "Mô tả là bắt buộc").max(500, "Tối đa 500 ký tự"),
})

type CategoryFormValues = z.infer<typeof categorySchema>

const emptyValues: CategoryFormValues = { category_name: "", slug: "", description: "" }

type CategoryFormDialogProps = {
  open: boolean
  /** null = tạo mới, có giá trị = chỉnh sửa */
  category: Category | null
  onOpenChange: (open: boolean) => void
  onSaved: () => void
}

export function CategoryFormDialog({ open, category, onOpenChange, onSaved }: CategoryFormDialogProps) {
  const isEdit = !!category
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: emptyValues,
  })

  // Nạp dữ liệu mỗi lần mở dialog
  useEffect(() => {
    if (!open) return
    form.reset(
      category
        ? { category_name: category.category_name, slug: category.slug, description: category.description }
        : emptyValues,
    )
  }, [open, category, form])

  const handleOpenChange = (nextOpen: boolean) => {
    if (isSubmitting) return
    onOpenChange(nextOpen)
  }

  const onSubmit = async (values: CategoryFormValues) => {
    setIsSubmitting(true)
    try {
      if (category) {
        await axiosClient.put(`/v1/categories/${category._id}`, values)
        toast.success("Category updated successfully")
      } else {
        await axiosClient.post("/v1/categories", values)
        toast.success("Category created successfully")
      }
      onOpenChange(false)
      onSaved()
    } catch (error) {
      toast.error(getErrorMessage(error, isEdit ? "Unable to update category" : "Unable to create category"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Sửa danh mục" : "Thêm danh mục"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Cập nhật thông tin danh mục." : "Nhập thông tin danh mục mới."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="category_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên danh mục</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      onChange={(event) => {
                        field.onChange(event)
                        // Khi tạo mới, slug tự sinh theo tên cho tới khi người dùng tự sửa slug
                        if (!isEdit && !form.getFieldState("slug").isDirty) {
                          form.setValue("slug", toSlug(event.target.value))
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="slug"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Slug</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mô tả</FormLabel>
                  <FormControl>
                    <Textarea rows={4} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isSubmitting}>
                Hủy
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Đang lưu..." : "Lưu"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
